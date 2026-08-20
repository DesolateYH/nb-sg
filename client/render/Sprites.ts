import Phaser from 'phaser'
import { ringAt, type MapDef, type Obstacle } from '../../shared/map'
import { depthOf, screenY, Y_SCALE } from './project'

/**
 * 渲染层与逻辑层的唯一接缝。
 * 全部用 Graphics 画，不加载素材文件（理由见地形 spec 第 3.1 节）。
 *
 * 伪 2.5D 的三条规矩：
 *   1. 位置一律经 screenY()，纵向压缩 Y_SCALE
 *   2. 有体积的东西画成「底部椭圆阴影 + 竖立矩形」，origin 取 (0.5, 1)，
 *      这样锚点就是它站在地面上的那个点
 *   3. 深度按世界 y 排，y 大的画在上层
 */

/** 与 Backdrop.ts 同一套确定式伪随机，苔痕碎石每次打开长得一样 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const BAMBOO = 0x4f7a3a
const BAMBOO_DARK = 0x35552a
const LEAF = 0x6fa04a
const STREAM = 0x4f8ba3
const STREAM_LIGHT = 0xbfe3ef
const STONE = 0x7c7669
const STONE_DARK = 0x554f45
const MOSS = 0x4f6b3a
const SHADOW = 0x000000
// 蜀汉旗色：官方三国题材里蜀国一贯是红底，这里取偏暗的朱红配金边
const SHU_RED = 0xa8342c
const SHU_GOLD = 0xd9b45a
const WOOD = 0x7a5a37
const WOOD_DARK = 0x543c24

/**
 * 障碍的几何中心。**分环必须按中心算，不能按 o.x/o.y**——
 * 矩形的 x/y 是左上角，溪水那块 (300,620) 的左上角落在外环（距中心 1071），
 * 中心 (450,640) 才在中环（936），按左上角查会把溪水画成断墙。
 */
function centerOf(o: Obstacle): { x: number; y: number } {
  if (o.shape === 'circle') return { x: o.x, y: o.y }
  return { x: o.x + o.w / 2, y: o.y + o.h / 2 }
}

/** 障碍的视觉高度，按所在环查表。溪水贴地，没有体积 */
function heightOf(o: Obstacle): number {
  const c = centerOf(o)
  switch (ringAt(c.x, c.y)) {
    case 'bamboo': return 60
    case 'creek': return 0
    case 'ruins': return 80
  }
}

/** 竹丛：地面阴影 + 几根竹杆 + 叶簇 */
function bambooClump(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
  h: number, rng: () => number,
): void {
  // 竹杆只散布在 ±0.55r 的范围内，阴影却按整个碰撞半径画，
  // 结果阴影比竹子本体还大一圈，看着像一摊黑水。阴影收到 0.7r。
  g.fillStyle(SHADOW, 0.26)
  g.fillEllipse(x, screenY(y), r * 1.4, r * 1.4 * Y_SCALE)
  const stalks = 5 + Math.floor(rng() * 3)
  for (let i = 0; i < stalks; i++) {
    const bx = x + (rng() - 0.5) * r * 1.1
    const by = screenY(y + (rng() - 0.5) * r * 0.9)
    const sh = h * (0.7 + rng() * 0.5)
    g.fillStyle(i % 2 === 0 ? BAMBOO : BAMBOO_DARK, 1)
    g.fillRect(bx - 2, by - sh, 4, sh)
    g.fillStyle(LEAF, 0.9)
    g.fillTriangle(bx, by - sh, bx - 12, by - sh + 10, bx + 2, by - sh + 14)
    g.fillTriangle(bx, by - sh + 4, bx + 12, by - sh + 14, bx - 2, by - sh + 18)
  }
}

/** 溪水：贴地的一片水面 + 几道波光，不挡视线所以不画高度 */
function creekWater(
  g: Phaser.GameObjects.Graphics, o: Extract<Obstacle, { shape: 'rect' }>,
  rng: () => number,
): void {
  g.fillStyle(STREAM, 0.75)
  g.fillRect(o.x, screenY(o.y), o.w, o.h * Y_SCALE)
  g.fillStyle(STREAM_LIGHT, 0.5)
  const ripples = Math.max(6, Math.floor(o.w / 14))
  for (let i = 0; i < ripples; i++) {
    g.fillRect(o.x + rng() * o.w, screenY(o.y + rng() * o.h), 6 + rng() * 16, 1)
  }
}

/**
 * 断墙 / 村口角块：画成**真正的盒子**——顶面 + 正面 + 地面阴影。
 *
 * 原来只画一个「从前边缘往上立 h」的矩形，正方形足迹投影后纵深 57.6px、
 * 墙高 60px，两者几乎相等，墙体正好盖住自己的足迹，读起来就是一块平铺在
 * 地上的砖。盒子的关键是**顶面与正面分开、用不同亮度**：顶面朝天更亮，
 * 正面朝人更暗，一眼就分出上下两个面。
 */
function stoneBox(
  g: Phaser.GameObjects.Graphics, o: Extract<Obstacle, { shape: 'rect' }>,
  h: number, rng: () => number,
): void {
  const backY = screenY(o.y)              // 足迹后边缘
  const frontY = screenY(o.y + o.h)       // 足迹前边缘
  const depth = Math.max(3, frontY - backY)

  // 地面阴影：比足迹稍外扩，压在盒子之下，读作「它站在这儿」
  g.fillStyle(SHADOW, 0.32)
  g.fillRect(o.x - 3, backY + 2, o.w + 6, depth + 3)

  // 正面（朝人的那一面）：从前边缘往上立 h，暗色
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(o.x, frontY - h, o.w, h)
  // 砖缝只画在正面
  g.lineStyle(1, 0x3f3a33, 0.85)
  const brick = 32
  for (let bx = o.x + brick; bx < o.x + o.w; bx += brick) {
    g.lineBetween(bx, frontY - h, bx, frontY)
  }
  for (let by = frontY - h + 15; by < frontY; by += 16) {
    g.lineBetween(o.x, by, o.x + o.w, by)
  }

  // 顶面：足迹整体抬高 h，亮色，与正面拼成一个盒子
  g.fillStyle(STONE, 1)
  g.fillRect(o.x, backY - h, o.w, depth)
  // 顶面前沿加一道高光，把两个面的转折线点出来
  g.fillStyle(0x9a937f, 1)
  g.fillRect(o.x, frontY - h - 2, o.w, 3)

  // 苔痕：顶面与正面各来几块
  for (let i = 0; i < Math.max(2, Math.floor(o.w / 60)); i++) {
    g.fillStyle(MOSS, 0.35 + rng() * 0.3)
    g.fillRect(o.x + rng() * Math.max(1, o.w - 18), backY - h + rng() * depth, 9 + rng() * 13, 3)
    g.fillStyle(MOSS, 0.3 + rng() * 0.25)
    g.fillRect(o.x + rng() * Math.max(1, o.w - 18), frontY - h + rng() * h, 8 + rng() * 12, 3)
  }
}

// ---------- 三国场景道具 ----------
// 这些道具**不参与碰撞**，纯装饰。位置一律从障碍本身推导，不另开坐标表——
// 这样道具永远跟着地图走，改了障碍不会漂，也不用重新验证地图的三条硬约束。
// 代价是玩家能走「穿过」它们，所以只往已有的实心障碍上或紧贴着放，
// 读起来像是那堵墙的一部分。

/** 旌旗：杆 + 飘起来的旗面 + 枪尖。插在中心村的角楼上 */
function banner(g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, h: number): void {
  const top = groundSy - h
  // 杆
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - 1.5, top - 46, 3, 46)
  // 枪尖
  g.fillStyle(SHU_GOLD, 1)
  g.fillTriangle(sx, top - 56, sx - 3, top - 46, sx + 3, top - 46)
  // 旗面：朝一侧飘，末端做成两个尖角（燕尾旗）
  g.fillStyle(SHU_RED, 1)
  g.fillPoints([
    new Phaser.Geom.Point(sx + 1, top - 44),
    new Phaser.Geom.Point(sx + 26, top - 40),
    new Phaser.Geom.Point(sx + 20, top - 32),
    new Phaser.Geom.Point(sx + 26, top - 24),
    new Phaser.Geom.Point(sx + 1, top - 22),
  ], true)
  // 金边与一道横纹，远看也知道是面旗不是块布
  g.lineStyle(1.5, SHU_GOLD, 0.95)
  g.lineBetween(sx + 2, top - 43, sx + 24, top - 39)
  g.lineBetween(sx + 2, top - 23, sx + 24, top - 25)
  g.fillStyle(SHU_GOLD, 0.9)
  g.fillRect(sx + 8, top - 36, 8, 3)
}

/**
 * 汉阙：巴蜀特有的石阙，成对立在墓道或城门两侧。
 * 形制是「台基 + 阙身 + 外挑的阙楼 + 屋顶」，画成双阙最好认。
 */
function hanQue(g: Phaser.GameObjects.Graphics, sx: number, groundSy: number): void {
  for (const off of [-17, 17]) {
    const x = sx + off
    const base = groundSy
    // 台基
    g.fillStyle(STONE_DARK, 1)
    g.fillRect(x - 11, base - 6, 22, 6)
    // 阙身：上收的梯形
    g.fillStyle(STONE, 1)
    g.fillPoints([
      new Phaser.Geom.Point(x - 8, base - 6),
      new Phaser.Geom.Point(x - 6, base - 52),
      new Phaser.Geom.Point(x + 6, base - 52),
      new Phaser.Geom.Point(x + 8, base - 6),
    ], true)
    // 阙身上的横向凿痕
    g.lineStyle(1, STONE_DARK, 0.8)
    for (let y = base - 16; y > base - 50; y -= 11) g.lineBetween(x - 7, y, x + 7, y)
    // 外挑的阙楼：比阙身宽出去一圈，这是汉阙最认得出的一笔
    g.fillStyle(0x8d8677, 1)
    g.fillRect(x - 13, base - 60, 26, 8)
    // 屋顶：两坡
    g.fillStyle(STONE_DARK, 1)
    g.fillTriangle(x, base - 72, x - 15, base - 60, x + 15, base - 60)
    g.fillStyle(MOSS, 0.35)
    g.fillRect(x - 6, base - 30, 7, 3)
  }
}

/** 石碑：碑首 + 碑身 + 阴刻的横线，脚下一圈苔 */
function stele(g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number): void {
  const base = groundSy
  g.fillStyle(SHADOW, 0.3)
  g.fillEllipse(sx, base, 34, 34 * Y_SCALE)
  // 碑座
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(sx - 13, base - 7, 26, 7)
  // 碑身：略微上收
  g.fillStyle(STONE, 1)
  g.fillPoints([
    new Phaser.Geom.Point(sx - 10, base - 7),
    new Phaser.Geom.Point(sx - 9, base - 54),
    new Phaser.Geom.Point(sx + 9, base - 54),
    new Phaser.Geom.Point(sx + 10, base - 7),
  ], true)
  // 碑首：圆额
  g.fillStyle(STONE, 1)
  g.fillEllipse(sx, base - 54, 19, 12)
  g.fillStyle(0x9a937f, 1)
  g.fillRect(sx - 9, base - 56, 18, 2)
  // 阴刻：几道横线当铭文
  g.lineStyle(1, 0x4a453c, 0.75)
  for (let i = 0; i < 6; i++) {
    const y = base - 48 + i * 6.5
    g.lineBetween(sx - 6, y, sx + 6 - rng() * 4, y)
  }
  g.fillStyle(MOSS, 0.4)
  g.fillRect(sx - 10, base - 14, 8, 4)
}

/** 拒马（鹿角）：两根交叉的木桩 + 一道横梁，挡骑兵用的 */
function chevalDeFrise(g: Phaser.GameObjects.Graphics, sx: number, groundSy: number): void {
  g.fillStyle(SHADOW, 0.22)
  g.fillEllipse(sx, groundSy, 40, 40 * Y_SCALE)
  g.lineStyle(4, WOOD, 1)
  g.lineBetween(sx - 14, groundSy - 2, sx + 14, groundSy - 30)
  g.lineBetween(sx + 14, groundSy - 2, sx - 14, groundSy - 30)
  g.lineStyle(3, WOOD_DARK, 1)
  g.lineBetween(sx - 16, groundSy - 16, sx + 16, groundSy - 16)
  // 削尖的头
  g.fillStyle(WOOD_DARK, 1)
  g.fillTriangle(sx + 14, groundSy - 34, sx + 11, groundSy - 28, sx + 17, groundSy - 28)
  g.fillTriangle(sx - 14, groundSy - 34, sx - 17, groundSy - 28, sx - 11, groundSy - 28)
}

/**
 * 障碍按所在环挑材质：内环竹丛、中环溪水、外环断墙。
 * 归属由 ringAt 查表决定，**不在 MapDef 里加字段**——
 * 地貌是纯渲染概念，不该污染服务器也在用的碰撞数据。
 * 中心村的四个角块落在内环，但它们是石砌的，走断墙那套画法。
 */
export function drawObstacles(scene: Phaser.Scene, map: MapDef): void {
  const g = scene.add.graphics()
  const rng = makeRng(4093)
  // 按世界 y 排序，让靠后的障碍压住靠前的
  const sorted = [...map.obstacles].sort((a, b) => a.y - b.y)
  for (const o of sorted) {
    const h = heightOf(o)
    const { x: cx, y: cy } = centerOf(o)
    if (o.shape === 'circle') {
      bambooClump(g, o.x, o.y, o.r, h || 60, rng)
      continue
    }
    // 近正方的小矩形是中心村角块，石砌；其余按环走水或墙
    const village = Math.abs(o.w - o.h) < 8 && o.w < 140
    if (h === 0 && !village) creekWater(g, o, rng)
    else stoneBox(g, o, h || 80, rng)

    // 道具：从障碍本身推导，不另开坐标表
    const frontSy = screenY(o.y + o.h)
    if (village) {
      // 中心村四个角楼各插一面蜀旗
      banner(g, o.x + o.w / 2, frontSy, h || 80)
    } else if (ringAt(cx, cy) === 'ruins') {
      // 外环断墙：一头立双汉阙（巴蜀特有），另一头立块石碑
      const long = o.w >= o.h
      // 阙要立得离墙远一点，不然会和墙体的顶面糊成一团
      if (long) {
        hanQue(g, o.x + 34, frontSy + 30)
        stele(g, o.x + o.w - 28, frontSy + 26, rng)
      } else {
        hanQue(g, o.x + o.w / 2, screenY(o.y) - 34)
        stele(g, o.x + o.w / 2, frontSy + 34, rng)
      }
    } else if (h === 0) {
      // 中环溪水：两端各一副拒马，读作「这儿设过防」
      chevalDeFrise(g, o.x + 14, screenY(o.y + o.h) + 8)
      chevalDeFrise(g, o.x + o.w - 14, screenY(o.y + o.h) + 8)
    }
  }
  // 一整块 Graphics 只能有一个深度，所以障碍统一压在实体之下，
  // 前后关系靠各自的地面阴影表达。2400x2400 的图上障碍稀疏，够用。
  g.setDepth(depthOf(0) - 1)
}

/** 竖立的身体。origin (0.5, 1)：锚点是它站在地面上的那个点 */
export function makeBody(
  scene: Phaser.Scene, w: number, h: number, tint: number,
): Phaser.GameObjects.Rectangle {
  const r = scene.add.rectangle(0, 0, w, h, tint)
  r.setOrigin(0.5, 1)
  return r
}

/** 脚下的椭圆阴影。有了它才看得出实体站在哪一格地面上 */
export function makeShadow(scene: Phaser.Scene, r: number): Phaser.GameObjects.Ellipse {
  return scene.add.ellipse(0, 0, r * 2, r * 2 * Y_SCALE, 0x000000, 0.32)
}

export function makeLabel(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text {
  return scene.add
    .text(0, 0, text, { fontSize: '13px', color: '#dfe3ec' })
    .setOrigin(0.5, 1)
}

export function makeHpBar(scene: Phaser.Scene, w: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics()
  g.setData('w', w)
  return g
}

/** x 是**中心**（身体 origin 是 0.5），不是左边缘 */
export function drawHpBar(
  g: Phaser.GameObjects.Graphics, x: number, y: number, ratio: number,
): void {
  const w = g.getData('w') as number
  g.clear()
  g.fillStyle(0x000000, 0.55)
  g.fillRect(x - w / 2, y, w, 4)
  g.fillStyle(ratio > 0.3 ? 0x5ad46a : 0xe05252, 1)
  g.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, ratio)), 4)
}
