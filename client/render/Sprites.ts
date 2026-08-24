import Phaser from 'phaser'
import { blocked, ringAt, type MapDef, type Obstacle, type Terrain } from '../../shared/map'
import { MOB_SPAWNS } from '../../shared/mobs'
import { litColor, mix, shade, shadowOffset } from './light'
import { depthOf, screenY, Y_SCALE } from './project'
import { softShadow, softShadowRect } from './shadow'
import {
  RUINS_PROPS, antlerFence, armyTent, brokenStele, hitchingPost,
  stoneLantern, strawStack, watchTower, well, type PropFn,
} from './props'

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
  // 结果阴影比竹子本体还大一圈，看着像一摊黑水。阴影收到 0.7r，
  // 再改成四层软阴影：竹丛的影子边缘本来就该是碎的（叶隙漏光）
  const bsh = shadowOffset(h)
  softShadow(g, x + bsh.dx, screenY(y) + bsh.dy, r * 0.72, 0.28)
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

/**
 * 卵石 / 荒石：一块矮圆石。溪谷带与古迹带里的圆形障碍走这条，
 * 不能都当竹丛画——一块河卵石长出竹叶来就说不通了。
 * 几何是「地面阴影 + 一个压扁的石身 + 顶上一道受光面」。
 */
function boulder(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
  body: number, top: number, rng: () => number,
): void {
  const sy = screenY(y)
  // 地面阴影贴着石头脚下，不能画得比石身大——大一圈就在石身外面留出一道
  // 深色环，那道环就是「轮胎感」的来源。软阴影正好治这个：外层最淡，
  // 露出来的那一圈几乎看不见
  softShadow(g, x + r * 0.22, sy + r * 0.1, r * 0.92, 0.32)

  // 石身按「一个受光的球」来叠，不是「暗身套个亮顶」：
  //   暗层整体往右下偏 → 只在右下露出一道暗边（背光面）
  //   中间调居中、同样大  → 占掉绝大部分面积
  //   亮层小、往左上偏    → 高光
  // 三层**尺寸相近**，所以不会出现一圈同心的深色环。
  const lift = r * 0.26                     // 露头压得矮：俯视看石头是个扁丘
  const w = r * 1.86
  const h = w * Y_SCALE + lift
  g.fillStyle(body, 1)
  g.fillEllipse(x + r * 0.13, sy - lift * 0.8, w, h)
  const mid = ((body >> 1) & 0x7f7f7f) + ((top >> 1) & 0x7f7f7f)
  g.fillStyle(mid, 1)
  g.fillEllipse(x - r * 0.05, sy - lift, w * 0.94, h * 0.92)
  g.fillStyle(top, 0.85)
  g.fillEllipse(x - r * 0.34, sy - lift - h * 0.2, w * 0.5, h * 0.42)

  // 一道裂纹。**只画一道，而且要偏离石心**——两道过圆心的线会在正中交叉成
  // 一个 X，俯视下读起来像井盖而不是石头。
  g.lineStyle(1, 0x000000, 0.2)
  const a = rng() * Math.PI
  const ox = (rng() - 0.5) * r * 0.5
  const oy = (rng() - 0.5) * r * 0.3
  g.lineBetween(
    x + ox - Math.cos(a) * r * 0.45, sy - lift + oy + Math.sin(a) * r * 0.2,
    x + ox + Math.cos(a) * r * 0.4, sy - lift + oy - Math.sin(a) * r * 0.18,
  )
}

/**
 * 溪水：贴地的一片水面 + 湿泥岸 + 波光。不挡视线所以不画高度。
 *
 * 水面画成**边缘起伏的多边形**而不是矩形：矩形填色配上直角，俯视下读起来
 * 是一条蓝胶带，不是水。做法是沿碰撞矩形的四条边采样，每个采样点沿法线
 * 抖动几个像素，首尾闭合成一圈。碰撞判定仍然认那个矩形，抖动只在视觉上。
 */
function creekWater(
  g: Phaser.GameObjects.Graphics, o: Extract<Obstacle, { shape: 'rect' }>,
  rng: () => number,
): void {
  const long = Math.max(o.w, o.h)
  const step = Math.max(14, long / 12)
  const edge: { x: number; y: number }[] = []
  // 沿矩形周长走一圈，每一步把点往外/往内推一点
  const walk = (
    x0: number, y0: number, dx: number, dy: number, len: number,
    nx: number, ny: number,
  ) => {
    for (let t = 0; t < len; t += step) {
      const j = (rng() - 0.35) * 9
      edge.push({ x: x0 + dx * t + nx * j, y: y0 + dy * t + ny * j })
    }
  }
  walk(o.x, o.y, 1, 0, o.w, 0, -1)                    // 上边，法线朝上
  walk(o.x + o.w, o.y, 0, 1, o.h, 1, 0)               // 右边
  walk(o.x + o.w, o.y + o.h, -1, 0, o.w, 0, 1)        // 下边
  walk(o.x, o.y + o.h, 0, -1, o.h, -1, 0)             // 左边
  const pts = edge.map((p) => new Phaser.Math.Vector2(p.x, screenY(p.y)))

  // 湿泥岸：同一圈轮廓稍微放大画一层深色，水就不是直接贴在草上
  g.fillStyle(0x5a4a33, 0.5)
  g.fillPoints(
    pts.map((p) => new Phaser.Math.Vector2(
      p.x + (p.x - (o.x + o.w / 2)) * 0.06,
      p.y + (p.y - screenY(o.y + o.h / 2)) * 0.16,
    )),
    true,
  )
  g.fillStyle(STREAM, 0.78)
  g.fillPoints(pts, true)
  // 波光：顺着水道的长边方向拉，横着画会像浮着一堆碎纸
  g.fillStyle(STREAM_LIGHT, 0.45)
  const horiz = o.w >= o.h
  for (let i = 0; i < Math.max(6, Math.floor(long / 16)); i++) {
    const px = o.x + 6 + rng() * Math.max(1, o.w - 12)
    const py = o.y + 4 + rng() * Math.max(1, o.h - 8)
    if (horiz) g.fillRect(px, screenY(py), 7 + rng() * 15, 1)
    else g.fillRect(px, screenY(py), 1, Math.max(1, (5 + rng() * 12) * Y_SCALE))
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

  // 地面阴影：往光的反方向（右下）偏，读作「它站在阳光下」而不是
  // 「它浮在自己的黑底上」。偏移量走 light.ts，全场一致
  const sh = shadowOffset(h)
  softShadowRect(g, o.x - 3 + sh.dx, backY + 2 + sh.dy, o.w + 6, depth + 3, 0.34)

  // 正面（朝人的那一面）：从前边缘往上立 h。法线朝下、背着光，所以是暗面
  g.fillStyle(litColor(STONE, 0, 1, 0.45), 1)
  g.fillRect(o.x, frontY - h, o.w, h)
  // 左端受侧光。四带渐变，和村舍的墙同一套做法
  for (let i = 0; i < 4; i++) {
    g.fillStyle(0x000000, i * 0.03)
    g.fillRect(o.x + (o.w * i) / 4, frontY - h, o.w / 4 + 1, h)
  }
  // 砖缝只画在正面
  g.lineStyle(1, 0x3f3a33, 0.85)
  const brick = 32
  for (let bx = o.x + brick; bx < o.x + o.w; bx += brick) {
    g.lineBetween(bx, frontY - h, bx, frontY)
  }
  for (let by = frontY - h + 15; by < frontY; by += 16) {
    g.lineBetween(o.x, by, o.x + o.w, by)
  }

  // 顶面：足迹整体抬高 h。法线朝上，正对着光，全场最亮的一个面
  g.fillStyle(litColor(STONE, 0, -1, 0.45), 1)
  g.fillRect(o.x, backY - h, o.w, depth)
  // 顶面前沿加一道高光，把两个面的转折线点出来
  g.fillStyle(mix(STONE, 0xffffff, 0.3), 1)
  g.fillRect(o.x, frontY - h - 2, o.w, 3)

  // 苔痕：顶面与正面各来几块
  for (let i = 0; i < Math.max(2, Math.floor(o.w / 60)); i++) {
    g.fillStyle(MOSS, 0.35 + rng() * 0.3)
    g.fillRect(o.x + rng() * Math.max(1, o.w - 18), backY - h + rng() * depth, 9 + rng() * 13, 3)
    g.fillStyle(MOSS, 0.3 + rng() * 0.25)
    g.fillRect(o.x + rng() * Math.max(1, o.w - 18), frontY - h + rng() * h, 8 + rng() * 12, 3)
  }
}

/**
 * 村舍：夯土墙 + **双坡瓦顶**。中心村的院落走这条，不走 stoneBox。
 *
 * stoneBox 的顶面是一整块平的亮灰，屋子读起来像个盖着盖的石头箱子。
 * 屋顶的关键是**屋脊**：把顶面分成前后两坡，两坡亮度不同，再加一道屋脊线
 * 和两头的檐口，一眼就是「房子」而不是「箱子」。
 * 汉末巴蜀民居是悬山顶，屋檐挑出墙体，所以顶要比墙宽一圈。
 *
 * **两坡的明暗一律由 light.ts 的光向决定，不手写色号。** 上一版是「前坡亮、
 * 后坡暗」，而全局光在屏幕左上方：后坡的法线朝上、正对着光，前坡朝下、背光，
 * 明暗正好反了。同一屏里石头、断墙的高光都在左上，只有屋顶的亮面在右下，
 * 六间屋子摆在一起时那一片就是散的。
 */
const ROOF_TILE = 0x6a6053   // 瓦色基调。两坡由 litColor 从它推
const WALL_EARTH = 0x77644a  // 夯土基调

function house(
  g: Phaser.GameObjects.Graphics, o: Extract<Obstacle, { shape: 'rect' }>,
  h: number, rng: () => number,
): void {
  const backY = screenY(o.y)
  const frontY = screenY(o.y + o.h)
  const depth = Math.max(4, frontY - backY)
  const eave = 7                          // 屋檐挑出墙体的宽度
  const wallH = h * 0.55                  // 墙占总高的一半多一点，剩下给屋顶
  const roofH = h - wallH

  // 地面投影：往光的反方向（右下）偏，而不是正对着足迹摆。
  // 正对着摆的影子读作「物体浮在自己的黑底上」，偏出去才读作「阳光下」
  const sh = shadowOffset(h)
  softShadowRect(
    g, o.x - eave - 2 + sh.dx, backY + 2 + sh.dy,
    o.w + eave * 2 + 4, depth + 4, 0.36,
  )

  // 夯土墙：正面朝镜头（法线朝下），背着光，所以是中间调偏暗
  g.fillStyle(litColor(WALL_EARTH, 0, 1, 0.34), 1)
  g.fillRect(o.x, frontY - wallH, o.w, wallH)
  // 左端受侧光：光在左上，墙的左侧比右侧亮。一道渐变而不是一刀切，
  // 分四带叠，带宽 o.w/4，越往右越暗
  for (let i = 0; i < 4; i++) {
    g.fillStyle(0x000000, i * 0.035)
    g.fillRect(o.x + (o.w * i) / 4, frontY - wallH, o.w / 4 + 1, wallH)
  }
  // 门与窗：门开在偏一侧而不是正中，正中对称一眼就假
  const doorX = o.x + o.w * (0.28 + rng() * 0.3)
  g.fillStyle(0x2e2620, 1)
  g.fillRect(doorX, frontY - wallH * 0.78, 15, wallH * 0.78)
  // 门内一点暖光：门洞是纯黑时读作一个方洞，有光才读作「屋里有人」
  g.fillStyle(0x6b4a22, 0.55)
  g.fillRect(doorX + 2, frontY - wallH * 0.5, 11, wallH * 0.5)
  if (o.w > 90) {
    g.fillStyle(0x4a3d2e, 1)
    g.fillRect(o.x + o.w - 30, frontY - wallH * 0.72, 16, 12)
  }

  // 屋顶：后坡法线朝上（正对光，亮），前坡法线朝下（背光，暗），中间一道屋脊
  const ridgeY = frontY - wallH - roofH * 0.55
  g.fillStyle(litColor(ROOF_TILE, 0, -1, 0.42), 1)            // 后坡，受光
  g.fillRect(o.x - eave, backY - wallH - roofH, o.w + eave * 2, ridgeY - (backY - wallH - roofH))
  g.fillStyle(litColor(ROOF_TILE, 0, 1, 0.42), 1)             // 前坡，背光
  g.fillRect(o.x - eave, ridgeY, o.w + eave * 2, frontY - wallH - ridgeY)
  // 屋脊
  g.fillStyle(shade(ROOF_TILE, 0.55), 1)
  g.fillRect(o.x - eave, ridgeY - 2, o.w + eave * 2, 3)
  // 屋脊上的一线高光：脊瓦的棱正对着光，这是屋顶最亮的一条
  g.fillStyle(mix(ROOF_TILE, 0xffffff, 0.3), 0.7)
  g.fillRect(o.x - eave, ridgeY - 3, o.w + eave * 2, 1.5)
  // 瓦垄：沿屋脊方向排一列短竖线，读作一片瓦。只画在前坡（后坡在光里，
  // 垄沟的阴影本来就浅），密度按屋宽走
  g.lineStyle(1, shade(ROOF_TILE, 0.62), 0.6)
  for (let tx = o.x - eave + 6; tx < o.x + o.w + eave; tx += 9) {
    g.lineBetween(tx, ridgeY + 1, tx, frontY - wallH)
  }
  // 檐口：屋顶最下沿一道深色，把屋顶从墙上"抬"起来
  g.fillStyle(shade(ROOF_TILE, 0.44), 1)
  g.fillRect(o.x - eave, frontY - wallH - 2, o.w + eave * 2, 3)
  // 屋檐投在墙上的影子。悬山顶挑出墙体 7px，墙顶那一条必然是暗的——
  // 少了这一笔，屋顶和墙读起来是拼在一起的两块色，不是一个屋檐盖着一堵墙
  g.fillStyle(SHADOW, 0.22)
  g.fillRect(o.x, frontY - wallH, o.w, 5)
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
  softShadow(g, sx + 6, base + 3, 17, 0.32)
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
  softShadow(g, sx + 5, groundSy + 2, 20, 0.24)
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
/** 一件待画的场景元素。y 是它**站在地面上那条线**的世界 y，用来排前后 */
interface SceneryItem {
  y: number
  draw: () => void
}

/** 障碍：按「形状 × 地带」查材质，产出一件待画元素 */
function obstacleItems(
  g: Phaser.GameObjects.Graphics, map: MapDef, rng: () => number,
): SceneryItem[] {
  return map.obstacles.map((o) => {
    const h = heightOf(o)
    const c = centerOf(o)
    const ring = ringAt(c.x, c.y)
    // 材质一律按「形状 × 地带」查，**不按尺寸猜**。
    // 上一版靠 `|w-h| < 8 && w < 140` 认中心村角块、靠 `h === 0` 认溪水——
    // 院墙改成长短不一之后这两个判断全错位：32×32 的补丁石被认成村舍插上蜀旗，
    // 六段院墙里有五段被认成溪水。形状 × 地带没有这个毛病。
    if (o.shape === 'circle') {
      return {
        y: o.y + o.r,
        draw: () => (ring === 'bamboo'
          ? bambooClump(g, o.x, o.y, o.r, h || 60, rng)
          : boulder(
            g, o.x, o.y, o.r,
            // 石身要和所在地带的地面色拉开：溪谷带地面偏黄砂，石头压深；
            // 古迹带地面是中灰，石头再压一档，顶面给足亮度才立得起来
            ring === 'creek' ? 0x5f5949 : 0x4d4a44,
            ring === 'creek' ? 0x8f8873 : 0x807a6d,
            rng,
          )),
      }
    }
    return {
      y: o.y + o.h,
      draw: () => {
        if (ring === 'creek') creekWater(g, o, rng)
        else if (ring === 'bamboo') house(g, o, h || 60, rng)  // 中心村的院落
        else stoneBox(g, o, h || 80, rng)                       // 古迹的断墙
      },
    }
  })
}

/**
 * 场景道具的**摆放层**。画法在 props.ts，这里只管「摆哪个、摆在哪」。
 *
 * 摆放分两类，缺一不可：
 *   1. **手指定的地标**——村里的井、屋顶的蜀旗、城门口的汉阙与箭楼。
 *      这些位置有意义，随机撒不出来，撒出来也读不出「这是村子、那是城门」。
 *   2. **按环随机的零散道具**——补密度。位置落在障碍里就丢掉（道具不参与
 *      碰撞，穿模只是难看），离刷怪点太近也丢掉（怪在道具里打架很乱）。
 *
 * 上一版是「一个障碍推一个道具」，障碍从 20 个涨到 65 个之后直接变成道具海：
 * 33 段溪水会长出 66 副拒马。道具数量该由**观感**定，不该由障碍数定。
 */
function propItems(
  g: Phaser.GameObjects.Graphics, map: MapDef, rng: () => number,
): SceneryItem[] {
  const items: SceneryItem[] = []
  const at = (x: number, y: number, fn: PropFn) =>
    items.push({ y, draw: () => fn(g, x, screenY(y), rng) })

  // ── 1. 中心村：生活气。坐标照着六段院墙的空隙挑，且离出生点 60px 以上 ──
  at(1148, 1148, well)
  at(1214, 1118, stoneLantern)
  at(1118, 1258, hitchingPost)
  at(1424, 1136, strawStack)
  // 蜀旗只插两面：西北屋舍与东南长屋。六面都插就成了旗海
  for (const o of [
    { x: 1024, y: 1030, w: 120, h: 74 },
    { x: 1240, y: 1290, w: 140, h: 58 },
  ]) {
    items.push({
      y: o.y + o.h + 1,   // +1：排在屋子之后，旗杆才不会被自家屋顶盖住
      draw: () => banner(g, o.x + o.w / 2, screenY(o.y + o.h), 60),
    })
  }

  // ── 2. 城门：那段城墙残段中间留的豁口 ────────────────────────
  // 豁口两侧立双汉阙（巴蜀特有），墙内一座箭楼，读作「这儿曾是关口」。
  //
  // 汉阙必须摆在**整段城墙的前边缘之外**（y > 2225）。原来摆在 2140 / 2152，
  // 正好落在相邻两段墙的 y 区间里：城墙残段的六块分别到 y 2128 / 2213 / 2225，
  // 按 y 排序之后墙画在阙之后，两座阙被墙盖掉了大半。
  // 摆到墙外也符合形制——汉阙本来就立在通往关口的**神道**两侧，不在门洞里。
  items.push({ y: 2246, draw: () => hanQue(g, 1432, screenY(2246)) })
  items.push({ y: 2252, draw: () => hanQue(g, 1588, screenY(2252)) })
  at(1508, 2054, watchTower)
  at(1652, 2238, brokenStele)

  // ── 3. 按环零散摆 ────────────────────────────────────────────
  // 随机池**不等于** props.ts 里那三张按环分的清单：那三张表答的是
  // 「这一环适合出现什么」，这里还要再剔掉「只该出现一次的地标」。
  // 井是村里的公共设施，竹林里冒出四口井一眼就假；箭楼已经在城门口立了一座，
  // 再随机撒几座就把那个地标冲淡了。
  const BY_RING: Record<Terrain, PropFn[]> = {
    bamboo: [strawStack, hitchingPost, stoneLantern],
    creek: [armyTent, antlerFence, strawStack],
    ruins: RUINS_PROPS,
  }
  let placed = 0
  for (let tries = 0; tries < 900 && placed < 30; tries++) {
    const x = 120 + rng() * (map.width - 240)
    const y = 120 + rng() * (map.height - 240)
    if (blocked(map, x, y, 26)) continue                              // 会穿进墙里或水里
    if (Math.hypot(x - map.spawnX, y - map.spawnY) < 300) continue     // 村里已经摆满了
    if (MOB_SPAWNS.some((s) => Math.hypot(x - s.x, y - s.y) < 150)) continue
    // 同一条纵深线上挤两件道具会互相穿插，粗略避开
    if (items.some((q) => Math.abs(q.y - y) < 50 && rng() < 0.7)) continue
    const list = BY_RING[ringAt(x, y)]
    at(x, y, list[Math.floor(rng() * list.length)])
    placed++
  }
  return items
}

/**
 * 障碍与场景道具，**一趟按世界 y 排序画完**。
 *
 * 必须合成一趟：分成两块 Graphics 的话，同一个深度上后画的那块永远压在
 * 前一块之上——站在屋子**背后**的水井会盖住屋顶，前后关系就反了。
 * 排序键取「站在地面上那条线」（矩形是 y+h，圆是 y+r），不是 y：
 * 按 y 排会让一间进深大的屋子排到它前面的东西之后去。
 */
export function drawScenery(scene: Phaser.Scene, map: MapDef): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics()
  const items = [
    ...obstacleItems(g, map, makeRng(4093)),
    ...propItems(g, map, makeRng(77213)),
  ].sort((a, b) => a.y - b.y)
  for (const it of items) it.draw()
  // 一整块 Graphics 只能有一个深度，所以场景统一压在实体之下，
  // 前后关系靠各自的地面阴影表达。
  g.setDepth(depthOf(0) - 1)
  return g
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
