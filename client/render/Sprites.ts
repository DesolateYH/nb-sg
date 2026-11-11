import Phaser from 'phaser'
import { blocked, ringAt, type MapDef, type Obstacle, type Terrain } from '../../shared/map'
import { drawBambooClump } from './bamboo'
import { MOB_SPAWNS } from '../../shared/mobs'
import { litColor, mix, shade, shadowOffset } from './light'
import { depthOf, screenY, Y_SCALE } from './project'
import { softShadow, softShadowRect } from './shadow'
import { drawHouse } from './house'
import { drawRuinWall } from './ruinwall'
import { drawCreek } from './water'
import {
  RUINS_PROPS, SCREE_PROPS, antlerFence, armyTent, brokenStele, hitchingPost,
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

// 竹子的三个色号跟着画法一起搬去了 bamboo.ts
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
    default: return 70             // 乱石岗：崩落的巨石，比断墙矮一档
  }
}

/**
 * 竹丛：地面阴影 + 竹子本体。本体的画法在 bamboo.ts，
 * 这里只负责按全局光向摆阴影——阴影偏移是场景级的约定，不该进竹子那个文件。
 */
function bambooClump(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
  h: number, rng: () => number,
): void {
  // 竹杆只散布在 ±0.55r 的范围内，阴影却按整个碰撞半径画，
  // 结果阴影比竹子本体还大一圈，看着像一摊黑水。阴影收到 0.72r，
  // 再改成四层软阴影：竹丛的影子边缘本来就该是碎的（叶隙漏光）
  const bsh = shadowOffset(h)
  softShadow(g, x + bsh.dx, screenY(y) + bsh.dy, r * 0.72, 0.28)
  drawBambooClump(g, x, y, r, h, rng)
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

// 溪水的画法搬去了 water.ts。那边补上了三层深浅的水体、水下石头与尾波、
// 断续的岸线泡沫和芦苇——这里原来只有「一圈起伏的多边形填一个单色蓝
// + 随机撒白色短横线」，单色的水体读作蓝纸，随机白线读作纸屑。

// 断墙的画法搬去了 ruinwall.ts。那边按「碎顶沿的分段剖面」重画：
// 上一版顶沿是一条直线，而「断墙」全部的信息量都在那条碎掉的顶沿上，
// 顶沿平直的话再多苔痕也只是一堵脏墙。顺带把通缝改成错缝（通缝的竖线会把
// 墙面切成一条条，读作瓷砖）、每块砖的色抖一点、加缺砖 / 水痕 / 压顶石 / 顶草。

// 村舍的画法搬去了 house.ts。那边补上了瓦垄×瓦陇的网格、屋脊两端起翘、
// 椽头、屋顶厚度、夯土的水平层、台基、角柱、门楣与格子窗——
// 这里原来每一坡是一块纯色矩形，缩到一屏看是一大片平的褐色板。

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
/**
 * 一件待画的场景元素。
 *
 * y 是它**站在地面上那条线**的世界 y，用来排前后；bounds 是它在**屏幕空间**
 * 占的那个方框，用来给它单独烤一块贴图（见 drawScenery 顶部的说明）。
 * draw 收一个 Graphics 参数而不是闭包捕获——每件元素要画进各自的临时 Graphics。
 */
interface Bounds { x: number; y: number; w: number; h: number }

interface SceneryItem {
  y: number
  bounds: Bounds
  draw: (g: Phaser.GameObjects.Graphics) => void
  /**
   * 平铺在地上（溪水）的元素不需要单独一块贴图——它没有高度，
   * 永远不该遮住任何人，烤进大地面贴图就行。
   */
  flat?: boolean
}

/**
 * 一件有体积的场景元素在屏幕上占的方框。**宁可给大**：多出来的是透明像素，
 * 只花一点显存；给小了会把屋脊的起翘、竹丛的叶簇裁掉一截，那是看得见的。
 */
function obstacleBounds(o: Obstacle, h: number): Bounds {
  const sh = shadowOffset(h)
  if (o.shape === 'circle') {
    // 竹丛的叶簇会伸出碰撞半径，纵向还要留出杆高（最高约 1.2h）与顶端叶簇
    const x0 = o.x - o.r * 1.7
    const x1 = o.x + o.r * 1.7 + sh.dx
    const y0 = screenY(o.y - o.r) - h * 1.4 - 26
    const y1 = screenY(o.y + o.r) + o.r * 0.9 + sh.dy + 10
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
  }
  // 矩形：屋檐挑出 7、屋脊起翘 9、顶草 14，都算进去
  const x0 = o.x - 14
  const x1 = o.x + o.w + 14 + sh.dx
  const y0 = screenY(o.y) - h - 30
  const y1 = screenY(o.y + o.h) + 14 + sh.dy
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

/**
 * 道具的方框。props.ts 里所有道具都从 (sx, groundSy) 往上长，
 * 最高的是箭楼（柱高 80 + 平台 + 顶棚），所以统一给一个够大的框。
 *
 * **尺寸按实测最宽的道具定**：鹿角栅的阴影半径 66、断碑倒板横向到 +65.5、
 * 营帐拉绳桩到 ±60。原来 ±58 / 底 +30 的框会把这三样的边缘裁掉
 * （RenderTexture 不画框外的像素），由 tests/sprites.test.ts 的贴图边界断言兜住。
 */
function propBounds(x: number, y: number): Bounds {
  return { x: x - 68, y: screenY(y) - 130, w: 136, h: 172 }
}

/** 障碍：按「形状 × 地带」查材质，产出一件待画元素 */
function obstacleItems(map: MapDef, rng: () => number): SceneryItem[] {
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
        bounds: obstacleBounds(o, h || 60),
        draw: (g: Phaser.GameObjects.Graphics) => (ring === 'bamboo'
          ? bambooClump(g, o.x, o.y, o.r, h || 60, rng)
          : boulder(
            g, o.x, o.y, o.r,
            // 石身要和所在地带的地面色拉开：溪谷带地面偏黄砂，石头压深；
            // 古迹带地面是中灰，石头再压一档，顶面给足亮度才立得起来
            // 乱石岗的石头比古迹带更青更冷，和那一带的地面一起偏离暖灰
            ring === 'creek' ? 0x5f5949 : ring === 'scree' ? 0x3f4547 : 0x4d4a44,
            ring === 'creek' ? 0x8f8873 : ring === 'scree' ? 0x77807f : 0x807a6d,
            rng,
          )),
      }
    }
    return {
      y: o.y + o.h,
      bounds: obstacleBounds(o, h || 80),
      // 溪水贴地、没有高度，标成 flat 直接烤进大地面贴图
      flat: ring === 'creek',
      draw: (g: Phaser.GameObjects.Graphics) => {
        if (ring === 'creek') drawCreek(g, o, rng)
        else if (ring === 'bamboo') drawHouse(g, o, h || 60, rng)  // 中心村的院落
        else drawRuinWall(g, o, h || 80, rng)                    // 古迹的断墙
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
function propItems(map: MapDef, rng: () => number): SceneryItem[] {
  const items: SceneryItem[] = []
  const at = (x: number, y: number, fn: PropFn) =>
    items.push({
      y,
      bounds: propBounds(x, y),
      draw: (g: Phaser.GameObjects.Graphics) => fn(g, x, screenY(y), rng),
    })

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
      bounds: {
        // 旗子从「屋顶那一点」再往上 60+56，且旗面朝右飘出 26
        x: o.x + o.w / 2 - 12, y: screenY(o.y + o.h) - 60 - 60,
        w: 48, h: 76,
      },
      draw: (g: Phaser.GameObjects.Graphics) => banner(g, o.x + o.w / 2, screenY(o.y + o.h), 60),
    })
  }

  // ── 2. 城门：那段城墙残段中间留的豁口 ────────────────────────
  // 豁口两侧立双汉阙（巴蜀特有），墙内一座箭楼，读作「这儿曾是关口」。
  //
  // 汉阙必须摆在**整段城墙的前边缘之外**（y > 2225）。原来摆在 2140 / 2152，
  // 正好落在相邻两段墙的 y 区间里：城墙残段的六块分别到 y 2128 / 2213 / 2225，
  // 按 y 排序之后墙画在阙之后，两座阙被墙盖掉了大半。
  // 摆到墙外也符合形制——汉阙本来就立在通往关口的**神道**两侧，不在门洞里。
  for (const [hx, hy] of [[1432, 2246], [1588, 2252]] as const) {
    items.push({
      y: hy,
      bounds: propBounds(hx, hy),
      draw: (g: Phaser.GameObjects.Graphics) => hanQue(g, hx, screenY(hy)),
    })
  }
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
    scree: SCREE_PROPS,
  }
  let placed = 0
  for (let tries = 0; tries < 900 && placed < 30; tries++) {
    const x = 120 + rng() * (map.width - 240)
    const y = 120 + rng() * (map.height - 240)
    // 会穿进墙里或水里。净空取 70 而不是紧贴障碍：最宽的道具（鹿角栅阴影
    // 半径 66）比人宽得多，只留 26 的话它的阴影和横杆会压到障碍上，
    // 而道具不参与碰撞，穿模只是难看。由 tests/sprites.test.ts 兜住。
    if (blocked(map, x, y, 70)) continue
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

/** drawScenery 的产物 */
export interface Scenery {
  /**
   * 平铺在地上的那些（只有溪水）。调用方把它烤进大地面贴图后销毁。
   * 单独一块是因为它必须压在地被物之下，而地被物又在同一张大贴图里。
   */
  flat: Phaser.GameObjects.Graphics
  /** 有体积的那些，每件已经烤成一块自带深度的贴图，调用方不需要再管 */
  tall: Phaser.GameObjects.RenderTexture[]
}

/**
 * 障碍与场景道具。
 *
 * **上一版把全部场景烤进一张 2400×1440 的大贴图，深度统一压在角色之下。**
 * 那么做的理由是性能（地被物那一层有上万条绘制指令），代价写在原注释里：
 * 「房子不会遮住站在它后面的角色，这是既有的取舍」。
 *
 * 那个代价其实很贵：走到屋子背后时角色整个画在屋顶之上，2.5D 的错觉当场破掉，
 * 而这是玩家在村里每分钟都会做的事。
 *
 * 这一版：
 *   - 平铺的（溪水）仍然烤进大贴图
 *   - **有体积的每件单独烤一块 RenderTexture**，深度取 depthOf(地面线 y)，
 *     和角色用的是同一个深度函数，于是遮挡关系自动正确
 *
 * 为什么是「每件一块贴图」而不是「一张大贴图 + 每件一个裁剪窗口」：
 * 裁剪窗口会互相重叠（相邻两间屋子的框必然重叠），重叠区里的半透明像素
 * （苔痕、阴影边缘）会被叠加两次而变深，而且另一件的像素会以**错误的深度**
 * 出现一次。每件一块贴图没有这个问题。
 *
 * 代价是 100 来个 RenderTexture、约 10MB 显存与一次性的创建开销。
 * 绘制开销反而更低：每帧 100 来个贴图四边形，而不是重走上万条 Graphics 指令。
 */
export function drawScenery(scene: Phaser.Scene, map: MapDef): Scenery {
  // 排序键取「站在地面上那条线」（矩形是 y+h，圆是 y+r），不是 y：
  // 按 y 排会让一间进深大的屋子排到它前面的东西之后去
  const items = [
    ...obstacleItems(map, makeRng(4093)),
    ...propItems(map, makeRng(77213)),
  ].sort((a, b) => a.y - b.y)

  const flat = scene.add.graphics()
  const tall: Phaser.GameObjects.RenderTexture[] = []
  // 临时画板复用一块：每件画完就 clear。建 100 块 Graphics 再销毁纯属浪费
  const pad = scene.add.graphics()

  for (const it of items) {
    if (it.flat) {
      it.draw(flat)
      continue
    }
    const b = it.bounds
    const w = Math.max(2, Math.ceil(b.w))
    const h = Math.max(2, Math.ceil(b.h))
    pad.clear()
    it.draw(pad)
    const rt = scene.add
      .renderTexture(b.x, b.y, w, h)
      .setOrigin(0, 0)
      // 和角色同一个深度函数，遮挡关系因此自动正确。
      // +0.5 让贴图排在**同一条地面线上的角色之后**：并排站时，
      // 玩家该是站在物件前面还是后面靠 y 分，正好相等时物件在前更像回事
      .setDepth(depthOf(it.y) + 0.5)
    // 几何是绝对坐标画的，整体挪 -b.x/-b.y 才落进这块贴图
    rt.draw(pad, -b.x, -b.y)
    tall.push(rt)
  }
  pad.destroy()
  return { flat, tall }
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

/**
 * 头顶的名字。
 *
 * **必须描边。** 上一版是 #dfe3ec 的纯文字，压在浅砂地（0x8a7a55）或屋顶
 * （0x6a6053）上时字和底几乎同明度，一屏怪的名字全是糊的。描边而不是加底板：
 * 底板会在角色头上摆一排小黑条，一屏七八个目标时那些条比名字还抢眼
 * （掉落物的名字用底板是因为它们会叠在一起，情况不同）。
 *
 * kind 决定颜色：自己偏暖白最跳，别的玩家偏冷白，怪偏灰——一眼分出敌我。
 */
export type LabelKind = 'self' | 'player' | 'mob'

const LABEL_COLOR: Record<LabelKind, string> = {
  self: '#fff3d6',
  player: '#cfe0ff',
  mob: '#d9d5c8',
}

export function makeLabel(
  scene: Phaser.Scene, text: string, kind: LabelKind = 'mob',
): Phaser.GameObjects.Text {
  return scene.add
    .text(0, 0, text, {
      fontSize: '13px',
      color: LABEL_COLOR[kind],
      // 描边 3px（Phaser 的 strokeThickness 是**总**粗细，两侧各 1.5px）。
      // 2px 在 13px 字号下不足以盖住笔画之间的缝
      stroke: '#0a0c11',
      strokeThickness: 3,
    })
    .setOrigin(0.5, 1)
    // 再垫一层投影：描边解决对比，投影解决「字浮在场景之上」的层次
    .setShadow(0, 1, '#00000099', 2, false, true)
}

export function makeHpBar(scene: Phaser.Scene, w: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics()
  g.setData('w', w)
  return g
}

// 血条的画法搬去了 hpbar.ts：那边加了描边、三档渐变、顶部高光和掉血残影。
export { drawHpBar } from './hpbar'
