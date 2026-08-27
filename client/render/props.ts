import Phaser from 'phaser'
import { shadowOffset } from './light'
import { Y_SCALE } from './project'
import { softShadow } from './shadow'

/**
 * 巴郡东郊的场景道具库。**纯装饰，不参与碰撞**。
 *
 * 为什么单独一个文件：Sprites.ts 里那四个道具（旌旗 / 汉阙 / 石碑 / 拒马）是
 * 跟着障碍推导位置的，画法和摆放写在一起。道具越多，摆放规则越该由布局层统一
 * 决定，所以这里只留「怎么画」，一个道具一个纯函数，位置由调用方给。
 *
 * 三条硬规矩，和 Sprites.ts 一致：
 *   1. 只用 Graphics 画几何，不加载任何图片素材
 *   2. 随机一律走参数传进来的 rng，**绝不碰 Math.random()**——
 *      场景每次打开必须长得一模一样，否则截图验收无从比对
 *   3. 有体积的东西 =「底部椭圆阴影 + 立起来的形体」，且**顶面比正面亮**
 *      （受光在上）。世界里的圆在屏幕上是椭圆，纵向一律压 Y_SCALE
 *
 * 坐标约定：(sx, groundSy) 是道具**站在地面上那个点**的屏幕坐标，
 * groundSy 由调用方用 screenY(worldY) 换算好。函数内部只往上（负 y）长。
 */

/** 道具绘制函数的统一签名。调用方按环随机挑一个来画 */
export type PropFn = (
  g: Phaser.GameObjects.Graphics,
  sx: number,
  groundSy: number,
  rng: () => number,
) => void

// 配色沿用 Sprites.ts / Backdrop.ts 那一套，新增的只有帐布与秸秆两族。
// 同名同值，改色时两边一起改（没有共享常量文件，抽一个只为四五个色号不划算）。
const SHADOW = 0x000000
const STONE = 0x7c7669
const STONE_LIGHT = 0x8d8677 // 汉阙的阙楼用的就是这个，当「受光顶面」
const STONE_HI = 0x9a937f // 石碑碑首那道高光
const STONE_DARK = 0x554f45
const MOSS = 0x4f6b3a
const WOOD = 0x7a5a37
const WOOD_LIGHT = 0x8a6a45 // 法杖杖身色，这里当受光的木料顶面
const WOOD_DARK = 0x543c24
const SHU_RED = 0xa8342c
const SHU_GOLD = 0xd9b45a
const CANVAS = 0xb3a179 // 帐布：麻本色，日头晒白的那种
const CANVAS_DARK = 0x8a7a58
const CANVAS_SHADE = 0x6f6244
const STRAW = 0xc9ad60
const STRAW_DARK = 0xa1873f
const STRAW_HI = 0xdcc27e
const DEAD_WOOD = 0x6b5844
const DEAD_WOOD_LIGHT = 0x8a7460
const DEAD_WOOD_DARK = 0x4a3c2e
const ROPE = 0xcbb98d
const THATCH = 0xa08a5c // 茅草顶
const THATCH_DARK = 0x6f5c38
const GLOW = 0xffd27a // 灯火

const P = (x: number, y: number): Phaser.Geom.Point => new Phaser.Geom.Point(x, y)

/**
 * 脚下的地面阴影。半径收的是**世界**半径，纵向压 Y_SCALE，
 * 所以画出来是椭圆——画正圆会让道具看着悬在半空。
 *
 * 走 shadow.ts 的软阴影：叠四层同心椭圆，中心浓、边缘化开。
 * 原来是一个等浓度硬边椭圆，读起来是「道具浮在一块黑底上」。
 * 影心往光的反方向（右下）偏一点点——偏得很小，因为道具都不高。
 */
function groundShadow(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number,
  rx: number, ry = rx, alpha = 0.28,
): void {
  const off = shadowOffset(12)
  softShadow(g, sx + off.dx, sy + off.dy, rx, alpha, undefined, ry * Y_SCALE)
}

/** 一小根地钉：斜插进土里的短木楔，配合拉绳用 */
function tentPeg(g: Phaser.GameObjects.Graphics, x: number, y: number, dir: number): void {
  g.lineStyle(2.5, WOOD_DARK, 1)
  g.lineBetween(x, y + 1, x - dir * 3, y - 6)
}

/**
 * 营帐 —— 汉末军帐。巴郡东郊是蜀国低级区，官军在溪谷驻防，
 * 一顶帐子立刻把「这儿有兵」说清楚，比再多一堵断墙有用。
 *
 * 几何：梯形帐身（下宽上窄）+ 出檐的三角帐顶 + 正面的黑三角门 + 四条拉绳地钉，
 * 顶上插一面蜀汉小旗。**帐顶用亮麻色、帐身用暗麻色**，两个面一分开，
 * 帐子就立住了；顶还要比帐身宽出去一圈（出檐），不然读成一个纸盒。
 */
export function armyTent(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  const w = 30 + rng() * 6 // 帐身半宽
  const wallH = 24 + rng() * 4
  const roofH = 26 + rng() * 5
  const eave = w + 5 // 出檐。挑太远（第一版 +8）帐身就整条被盖住，读成一个圆锥
  const wallTop = groundSy - wallH
  const apex = wallTop - roofH

  // 阴影别铺满足迹：给到 22 的纵向半径时，帐子底下是一汪黑水
  groundShadow(g, sx, groundSy, w + 4, 13, 0.26)

  // 帐身：下宽上窄的梯形，暗麻色（朝人的那一面）
  g.fillStyle(CANVAS_DARK, 1)
  g.fillPoints([
    P(sx - w, groundSy), P(sx - w + 3, wallTop),
    P(sx + w - 3, wallTop), P(sx + w, groundSy),
  ], true)
  // 帐身下缘压一道更暗的边，把布和地面分开
  g.fillStyle(CANVAS_SHADE, 0.8)
  g.fillRect(sx - w, groundSy - 3, w * 2, 3)

  // 帐顶：出檐的三角，亮麻色（受光在上）
  g.fillStyle(CANVAS, 1)
  g.fillTriangle(sx, apex, sx - eave, wallTop, sx + eave, wallTop)
  // 顶上的缝：从脊往檐口收的几道，读作一幅一幅的布
  g.lineStyle(1, CANVAS_DARK, 0.75)
  for (let i = -1; i <= 1; i++) {
    g.lineBetween(sx, apex + 2, sx + i * eave * 0.62, wallTop)
  }
  // 檐口：一条暗缝把顶和帐身的转折点出来
  g.fillStyle(CANVAS_SHADE, 0.9)
  g.fillRect(sx - eave, wallTop - 1, eave * 2, 2)

  // 门：正中一个黑三角开口，掀起的一角压在旁边
  g.fillStyle(0x2a2318, 0.92)
  g.fillTriangle(sx, wallTop + 4, sx - 8, groundSy, sx + 8, groundSy)
  g.fillStyle(CANVAS, 0.9)
  g.fillTriangle(sx + 7, wallTop + 5, sx + 14, groundSy - 2, sx + 6, groundSy - 1)

  // 拉绳 + 地钉：从檐角斜拉到地上，帐子才像绷紧的布而不是个积木
  g.lineStyle(1, ROPE, 0.85)
  for (const s of [-1, 1]) {
    const pegX = sx + s * (w + 18 + rng() * 6)
    const pegY = groundSy + 4 + rng() * 3
    g.lineBetween(sx + s * (eave - 3), wallTop + 1, pegX, pegY)
    tentPeg(g, pegX, pegY, s)
  }

  // 帐顶的小旗：短杆 + 燕尾三角旗，蜀汉朱红配金
  const flip = rng() < 0.5 ? -1 : 1
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - 1, apex - 16, 2, 17)
  g.fillStyle(SHU_RED, 1)
  g.fillTriangle(sx + flip, apex - 16, sx + flip * 13, apex - 12, sx + flip, apex - 6)
  g.fillStyle(SHU_GOLD, 0.9)
  g.fillRect(sx - 1.5, apex - 18, 3, 3)
}

/**
 * 箭楼 / 望楼 —— 木构瞭望塔，比人高两倍多（顶棚约 118px，玩家 48px）。
 * 汉末屯戍必有望楼，放在溪谷渡口一带最合理，而且它是全场唯一的高物，
 * 远处看得见它就知道往哪走。
 *
 * 几何：后一对斜柱（暗色，往上收）→ 平台盒子（顶面亮 / 正面暗）→
 * 前一对斜柱（亮色，压住平台底）→ 横向踏杆当梯 → 栏杆 → 出檐的茅草顶棚。
 * 前后柱在屏幕上错开 depth 个像素（足迹纵深投影后的高度），这一错就有纵深了。
 */
export function watchTower(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  const depth = 13 // 足迹纵深投影后的屏幕高度
  const legH = 70 + rng() * 10
  const spread = 24 + rng() * 3 // 柱脚外张
  const backGY = groundSy - depth
  const platFront = groundSy - legH // 平台底面（正面上沿）
  const platH = 6
  const halfW = 26

  groundShadow(g, sx, groundSy - depth / 2, spread + 8, 20, 0.3)

  // 后柱：先画，被平台和前柱压住，颜色更暗（背光）
  g.lineStyle(5, WOOD_DARK, 1)
  for (const s of [-1, 1]) {
    g.lineBetween(sx + s * spread, backGY, sx + s * (spread * 0.5), platFront - depth)
  }
  g.lineStyle(3, WOOD_DARK, 0.9)
  g.lineBetween(sx - spread * 0.8, backGY - 18, sx + spread * 0.8, backGY - 30)

  // 平台：顶面（亮）+ 正面（暗），就是 Sprites 里 stoneBox 那套两面拼盒
  g.fillStyle(WOOD_LIGHT, 1)
  g.fillRect(sx - halfW, platFront - platH - depth, halfW * 2, depth + 2)
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - halfW, platFront - platH, halfW * 2, platH)
  // 正面的板缝
  g.lineStyle(1, 0x3b2a19, 0.8)
  for (let bx = sx - halfW + 9; bx < sx + halfW; bx += 9) {
    g.lineBetween(bx, platFront - platH, bx, platFront)
  }

  // 前柱：压在平台之下，亮一档（受光面）
  g.lineStyle(5, WOOD, 1)
  for (const s of [-1, 1]) {
    g.lineBetween(sx + s * spread, groundSy, sx + s * (spread * 0.5), platFront)
  }
  // 交叉斜撑 + 当梯子用的横踏杆
  g.lineStyle(2.5, WOOD_DARK, 0.95)
  g.lineBetween(sx - spread + 3, groundSy - 6, sx + spread - 3, platFront + 10)
  g.lineBetween(sx + spread - 3, groundSy - 6, sx - spread + 3, platFront + 10)
  g.lineStyle(2, WOOD_LIGHT, 0.9)
  for (let i = 1; i <= 4; i++) {
    const t = i / 5
    const y = groundSy - (groundSy - platFront) * t
    const hw = spread * (1 - t * 0.5) - 2
    g.lineBetween(sx - hw, y, sx + hw, y)
  }

  // 栏杆：立柱 + 上下两道横杆，站在平台顶面的前沿上
  const railBase = platFront - platH
  const railH = 14
  g.fillStyle(WOOD, 1)
  for (const x of [sx - halfW + 2, sx - 9, sx + 9, sx + halfW - 4]) {
    g.fillRect(x, railBase - railH, 2.5, railH)
  }
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - halfW, railBase - railH, halfW * 2, 2.5)
  g.fillRect(sx - halfW, railBase - railH * 0.5, halfW * 2, 2)

  // 顶棚：出檐的茅草四坡顶，顶面亮、檐下压一道暗影
  const eaveY = railBase - railH - 2
  const roofH = 20
  g.fillStyle(THATCH, 1)
  g.fillPoints([
    P(sx - halfW - 8, eaveY), P(sx - 9, eaveY - roofH),
    P(sx + 9, eaveY - roofH), P(sx + halfW + 8, eaveY),
  ], true)
  // 脊：最亮的一条，屋顶的最高处
  g.fillStyle(0xbda677, 1)
  g.fillRect(sx - 9, eaveY - roofH - 1.5, 18, 3)
  // 茅草纹：从脊往檐口的斜线
  g.lineStyle(1, THATCH_DARK, 0.65)
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7
    g.lineBetween(
      sx - 9 + 18 * t, eaveY - roofH + 1,
      sx - halfW - 8 + (halfW + 8) * 2 * t, eaveY - 1,
    )
  }
  g.fillStyle(THATCH_DARK, 0.9)
  g.fillRect(sx - halfW - 8, eaveY, (halfW + 8) * 2, 3)
}

/**
 * 石灯笼 —— 道旁 / 祠前的照明石构。巴郡的祠庙古迹带着这种小石作，
 * 而且它是本库里唯一会**发光**的道具，夜色下的外环靠它点几处暖色。
 *
 * 几何：台座（顶面亮 / 正面暗）+ 束腰石柱 + 灯室（暖光窗 + 一圈光晕）+
 * 出檐的四坡顶盖 + 顶上宝珠。整体 56px 上下，比石碑矮一头，不抢戏。
 */
export function stoneLantern(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  groundShadow(g, sx, groundSy, 15, 12, 0.3)

  // 台座：正面暗、顶面亮
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(sx - 13, groundSy - 6, 26, 6)
  g.fillStyle(STONE, 1)
  g.fillRect(sx - 13, groundSy - 8.5, 26, 3)

  // 石柱：左侧留一道高光，圆柱感就出来了
  const colH = 22 + rng() * 4
  const colTop = groundSy - 8.5 - colH
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(sx - 4.5, colTop, 9, colH)
  g.fillStyle(STONE, 1)
  g.fillRect(sx - 4.5, colTop, 3.5, colH)
  // 束腰的两道箍
  g.fillStyle(STONE_HI, 0.9)
  g.fillRect(sx - 6, colTop + colH * 0.35, 12, 2)
  g.fillRect(sx - 6, colTop + colH * 0.7, 12, 2)

  // 灯室：盒子 + 暖光窗 + 光晕。光晕先画，压在灯室下面才不糊住窗
  const roomH = 14
  const roomTop = colTop - roomH
  g.fillStyle(GLOW, 0.13)
  g.fillEllipse(sx, roomTop + roomH / 2, 46, 46 * Y_SCALE)
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(sx - 11, roomTop, 22, roomH)
  g.fillStyle(GLOW, 0.95)
  g.fillRect(sx - 5.5, roomTop + 3, 11, roomH - 6)
  g.fillStyle(0xfff3cf, 0.9)
  g.fillRect(sx - 3, roomTop + 5, 6, roomH - 10)
  // 灯室顶面：亮一档
  g.fillStyle(STONE, 1)
  g.fillRect(sx - 11, roomTop - 2.5, 22, 3)

  // 顶盖：出檐的四坡，比灯室宽出去 4px
  g.fillStyle(STONE_LIGHT, 1)
  g.fillPoints([
    P(sx - 15, roomTop - 2.5), P(sx - 5, roomTop - 11),
    P(sx + 5, roomTop - 11), P(sx + 15, roomTop - 2.5),
  ], true)
  g.fillStyle(STONE_DARK, 0.8)
  g.fillRect(sx - 15, roomTop - 2.5, 30, 2)
  // 宝珠
  g.fillStyle(STONE_HI, 1)
  g.fillCircle(sx, roomTop - 13, 3)

  // 苔痕：石作在川东的湿气里长苔是常态
  g.fillStyle(MOSS, 0.3 + rng() * 0.25)
  g.fillRect(sx - 12 + rng() * 6, groundSy - 6, 7, 4)
}

/**
 * 拴马桩 —— 汉代乡野常见的小石雕木桩，桩头刻个狮/猴脑袋。
 * 有马桩就意味着这儿有人来往，适合摆在营帐、水井、村口边上当生活气。
 *
 * 几何：短木桩（左亮右暗当圆柱）+ 桩头的石雕圆脑袋（耳朵 + 两点眼）+
 * 一条垂下来的拴绳，绳尾在地上盘一圈。桩只有 30-38px 高，是本库最小的道具。
 */
export function hitchingPost(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  const h = 30 + rng() * 8
  const side = rng() < 0.5 ? -1 : 1 // 绳往哪边垂

  groundShadow(g, sx, groundSy, 11, 9, 0.28)

  // 木桩
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - 5, groundSy - h, 10, h)
  g.fillStyle(WOOD, 1)
  g.fillRect(sx - 5, groundSy - h, 3.5, h)
  // 桩身的两道磨痕
  g.lineStyle(1, 0x3b2a19, 0.7)
  g.lineBetween(sx - 4, groundSy - h * 0.4, sx + 4, groundSy - h * 0.4)

  // 桩头：石雕狮头。用石色和木身分开，一眼看出是「刻的」。
  // 耳朵刻意做小——挑高了会读成天线，第一版就栽在这儿
  const hy = groundSy - h - 5
  g.fillStyle(STONE_DARK, 1)
  g.fillEllipse(sx, hy + 1, 17, 14)
  g.fillStyle(STONE, 1)
  g.fillEllipse(sx, hy - 1, 16, 13)
  // 耳：贴着头顶的两个小三角
  g.fillStyle(STONE_DARK, 1)
  g.fillTriangle(sx - 6.5, hy - 3, sx - 4.5, hy - 6.5, sx - 2.5, hy - 3)
  g.fillTriangle(sx + 2.5, hy - 3, sx + 4.5, hy - 6.5, sx + 6.5, hy - 3)
  // 鬃：几道**收在头轮廓里**的短凿痕。第一版画到轮廓外面，
  // 结果那颗头顶着一圈毛刺，读成个玩偶而不是石雕
  g.lineStyle(1, 0x453f36, 0.55)
  for (const dx of [-5, 0, 5]) {
    g.lineBetween(sx + dx, hy - 4.5, sx + dx * 1.15, hy - 1.5)
  }
  // 眼 + 鼻：点到为止，五官越清楚越像卡通
  g.fillStyle(0x3a352e, 0.85)
  g.fillCircle(sx - 2.8, hy + 0.5, 1.1)
  g.fillCircle(sx + 2.8, hy + 0.5, 1.1)
  g.fillRect(sx - 1.5, hy + 3.5, 3, 1.2)

  // 拴绳：三段折线近似垂下的弧，绳尾在地上盘一圈
  const ex = sx + side * (16 + rng() * 8)
  g.lineStyle(1.5, ROPE, 0.9)
  g.beginPath()
  g.moveTo(sx + side * 4, groundSy - h + 3)
  g.lineTo(sx + side * 11, groundSy - h * 0.45)
  g.lineTo(ex, groundSy - 3)
  g.strokePath()
  g.lineStyle(1.2, ROPE, 0.75)
  g.strokeEllipse(ex, groundSy - 1, 11, 11 * Y_SCALE)
}

/**
 * 枯木 / 断树 —— 折断的树干加几根残枝。外环是古迹残垣，
 * 立着几根死树比再种一丛竹子更能读出「这一带荒了」。
 *
 * 几何：根盘的三个小三角 + 上收的树干多边形（**顶边是撕裂的锯齿**，
 * 这是「断」而不是「砍」的关键）+ 断口的浅色新木 + 两三根分叉残枝 + 一个树洞。
 * 树干左侧一条浅色带当受光面。倾斜方向、枝条长短都走 rng。
 */
export function deadTree(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  const h = 52 + rng() * 18
  const lean = (rng() - 0.5) * 12
  const tx = sx + lean // 断口中心

  groundShadow(g, sx, groundSy, 17, 13, 0.3)

  // 根盘：三个外张的小三角，把树干和地面咬住
  g.fillStyle(DEAD_WOOD_DARK, 1)
  for (const s of [-1, 0, 1]) {
    g.fillTriangle(sx + s * 9, groundSy + 2, sx + s * 13, groundSy - 1, sx + s * 4, groundSy - 9)
  }

  // 树干：上收，顶边撕成两个尖一个缺口
  const trunk = [
    P(sx - 8, groundSy), P(tx - 5, groundSy - h),
    P(tx - 2, groundSy - h + 7), P(tx + 1, groundSy - h - 4),
    P(tx + 4, groundSy - h + 3), P(tx + 5.5, groundSy - h),
    P(sx + 8, groundSy),
  ]
  g.fillStyle(DEAD_WOOD, 1)
  g.fillPoints(trunk, true)
  // 受光的左半侧
  g.fillStyle(DEAD_WOOD_LIGHT, 0.5)
  g.fillPoints([
    P(sx - 8, groundSy), P(tx - 5, groundSy - h),
    P(tx - 1.5, groundSy - h), P(sx - 2, groundSy),
  ], true)
  // 断口的新木：比树皮浅得多，一眼看出是新折的。压扁一点，
  // 尖挑得太高会读成一根削好的木桩而不是折断的树
  g.fillStyle(0xa08a6c, 0.95)
  g.fillPoints([
    P(tx - 4.5, groundSy - h + 2), P(tx - 1, groundSy - h - 2),
    P(tx + 2, groundSy - h + 1), P(tx + 5, groundSy - h + 2.5),
  ], true)
  // 树皮裂纹
  g.lineStyle(1, DEAD_WOOD_DARK, 0.8)
  for (let i = 0; i < 3; i++) {
    const t = 0.15 + i * 0.28
    g.lineBetween(
      sx + lean * t + (rng() - 0.5) * 8, groundSy - h * t,
      sx + lean * (t + 0.2) + (rng() - 0.5) * 6, groundSy - h * (t + 0.2),
    )
  }
  // 树洞
  g.fillStyle(0x2a2118, 0.85)
  g.fillEllipse(sx + lean * 0.4 + 1, groundSy - h * 0.45, 6, 8)

  // 残枝：从树干两侧斜上分叉，末端再分一次
  const branches = 2 + Math.floor(rng() * 2)
  for (let i = 0; i < branches; i++) {
    const s = i % 2 === 0 ? 1 : -1
    const t = 0.45 + i * 0.18 + rng() * 0.08
    const bx = sx + lean * t + s * 5
    const by = groundSy - h * t
    const ex = bx + s * (14 + rng() * 12)
    const ey = by - (10 + rng() * 14)
    g.lineStyle(3.5, DEAD_WOOD, 1)
    g.lineBetween(bx, by, ex, ey)
    g.lineStyle(2, DEAD_WOOD_DARK, 1)
    g.lineBetween(ex, ey, ex + s * (5 + rng() * 6), ey - (6 + rng() * 8))
    g.lineBetween(ex, ey, ex + s * (8 + rng() * 6), ey + 3)
  }
}

/**
 * 断碑 —— 断成两截的石碑：下半截带着碑座还立着，上半截整块**倒在地上**。
 * 和 Sprites.ts 里那块完好的 stele 是一对：立着的是「有人管的古迹」，
 * 断的是「没人管了」。外环残垣段用这个。
 *
 * 几何：碑座 + 锯齿断口的残身（立）；倒地那截按投影画——方向向量的纵向压
 * Y_SCALE，先画暗色的板厚再画亮色的顶面，**顶面亮 + 一道侧厚**就贴在地上了。
 * 铭文横线跟着石板一起旋转，不然会像贴纸。
 */
export function brokenStele(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  // ---- 立着的下半截 ----
  groundShadow(g, sx, groundSy, 15, 12, 0.3)
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(sx - 13, groundSy - 6, 26, 6)
  // 残身要够高（26-32px，约完好石碑的一半）才读得出是「碑的下半截」；
  // 第一版只留 16px，配上锯齿顶就成了地上一块石头
  const stubH = 26 + rng() * 6
  g.fillStyle(STONE, 1)
  g.fillPoints([
    P(sx - 10, groundSy - 6), P(sx - 9.5, groundSy - stubH),
    P(sx - 3, groundSy - stubH + 6), P(sx + 2, groundSy - stubH - 5),
    P(sx + 9, groundSy - stubH + 2), P(sx + 10, groundSy - 6),
  ], true)
  // 左侧受光面
  g.fillStyle(STONE_LIGHT, 0.55)
  g.fillPoints([
    P(sx - 10, groundSy - 6), P(sx - 9.5, groundSy - stubH),
    P(sx - 5, groundSy - stubH + 3), P(sx - 5, groundSy - 6),
  ], true)
  // 断口那圈亮边：新裂的石头比风化面亮
  g.lineStyle(1.5, STONE_HI, 0.9)
  g.beginPath()
  g.moveTo(sx - 9.5, groundSy - stubH)
  g.lineTo(sx - 3, groundSy - stubH + 6)
  g.lineTo(sx + 2, groundSy - stubH - 5)
  g.lineTo(sx + 9, groundSy - stubH + 2)
  g.strokePath()
  // 残存的铭文：横着断掉的几行字，这是「碑」而不是「石头」的证据
  g.lineStyle(1, 0x4a453c, 0.7)
  for (let i = 0; i < 3; i++) {
    const y = groundSy - 11 - i * 5.5
    g.lineBetween(sx - 6, y, sx + 5 - rng() * 3, y)
  }
  g.fillStyle(MOSS, 0.35)
  g.fillRect(sx - 10, groundSy - 12, 7, 5)

  // ---- 倒在地上的上半截 ----
  const ang = 0.3 + rng() * 0.6 // 石板朝右前方倒
  const ux = Math.cos(ang)
  const uy = Math.sin(ang) * Y_SCALE // 世界方向投到屏幕，纵向压扁
  const px = -Math.sin(ang)
  const py = Math.cos(ang) * Y_SCALE
  const cx = sx + 30 + rng() * 10
  const cy = groundSy + 10 + rng() * 6
  const hl = 24 // 半长
  const hw = 9 // 半宽
  const thick = 5

  const quad = (dy: number): Phaser.Geom.Point[] => [
    P(cx - ux * hl - px * hw, cy - uy * hl - py * hw + dy),
    P(cx + ux * hl - px * hw, cy + uy * hl - py * hw + dy),
    P(cx + ux * hl + px * hw, cy + uy * hl + py * hw + dy),
    P(cx - ux * hl + px * hw, cy - uy * hl + py * hw + dy),
  ]
  // 地面阴影 + 石板的侧厚（暗）+ 顶面（亮）
  g.fillStyle(SHADOW, 0.26)
  g.fillPoints(quad(thick + 3), true)
  g.fillStyle(STONE_DARK, 1)
  g.fillPoints(quad(thick), true)
  g.fillStyle(STONE_LIGHT, 1)
  g.fillPoints(quad(0), true)
  // 铭文：跟着石板转的几道阴刻
  g.lineStyle(1, 0x4a453c, 0.7)
  for (let i = -2; i <= 2; i++) {
    const t = i * 7.5
    g.lineBetween(
      cx + ux * t - px * (hw - 2.5), cy + uy * t - py * (hw - 2.5),
      cx + ux * t + px * (hw - 2.5 - rng() * 4), cy + uy * t + py * (hw - 2.5 - rng() * 4),
    )
  }
  // 靠断口那头缺一角
  g.fillStyle(STONE_DARK, 0.9)
  g.fillTriangle(
    cx - ux * hl - px * hw, cy - uy * hl - py * hw,
    cx - ux * (hl - 7) - px * hw, cy - uy * (hl - 7) - py * hw,
    cx - ux * hl + px * 2, cy - uy * hl + py * 2,
  )
  g.fillStyle(MOSS, 0.3 + rng() * 0.2)
  g.fillEllipse(cx + ux * 9, cy + uy * 9, 12, 7)
}

/**
 * 水井 —— 井台 + 井圈 + 辘轳架。有井就有村，摆在竹林内环靠村那侧最顺。
 *
 * 几何：井台是一大一小两个椭圆错开画（下面那个暗、上面那个亮 = 台面厚度）；
 * 井圈是**标准圆柱**——底椭圆 + 侧墙矩形 + 顶椭圆，顶椭圆亮，中间再挖一个
 * 近黑的井口，井底给一点水光。辘轳架是两根立柱 + 顶横梁 + 横卧的辘轳筒 +
 * 摇把，绳从筒上垂进井口，旁边地上搁一只木桶。
 */
export function well(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  groundShadow(g, sx, groundSy + 1, 32, 26, 0.26)

  // 井台：两个错开的椭圆 = 一圈台沿的厚度
  g.fillStyle(STONE_DARK, 1)
  g.fillEllipse(sx, groundSy + 1, 60, 60 * Y_SCALE)
  g.fillStyle(STONE_LIGHT, 1)
  g.fillEllipse(sx, groundSy - 3, 56, 56 * Y_SCALE)
  // 台面上的铺石缝
  g.lineStyle(1, 0x6b6558, 0.6)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI
    g.lineBetween(
      sx - Math.cos(a) * 27, groundSy - 3 - Math.sin(a) * 27 * Y_SCALE,
      sx + Math.cos(a) * 27, groundSy - 3 + Math.sin(a) * 27 * Y_SCALE,
    )
  }

  // 井圈：圆柱
  const curbH = 12
  const base = groundSy - 4
  const top = base - curbH
  g.fillStyle(STONE_DARK, 1)
  g.fillEllipse(sx, base, 36, 36 * Y_SCALE)
  g.fillRect(sx - 18, top, 36, curbH)
  g.fillStyle(STONE, 1)
  g.fillEllipse(sx, top, 36, 36 * Y_SCALE)
  // 井圈的砌缝
  g.lineStyle(1, 0x3f3a33, 0.7)
  for (const dx of [-11, 0, 11]) g.lineBetween(sx + dx, top + 2, sx + dx, base)
  // 井口 + 井底的一点水光
  g.fillStyle(0x1b232a, 1)
  g.fillEllipse(sx, top, 24, 24 * Y_SCALE)
  g.fillStyle(0x4f8ba3, 0.4)
  g.fillEllipse(sx, top + 1, 12, 12 * Y_SCALE)
  g.fillStyle(MOSS, 0.3)
  g.fillRect(sx - 17 + rng() * 8, top + 4, 8, 4)

  // 辘轳架：两柱 + 横梁（顶面亮）
  const postH = 40 + rng() * 5
  const beamY = base - postH
  g.fillStyle(WOOD_DARK, 1)
  for (const s of [-1, 1]) g.fillRect(sx + s * 20 - 2.5, beamY, 5, postH)
  g.fillStyle(WOOD, 1)
  for (const s of [-1, 1]) g.fillRect(sx + s * 20 - 2.5, beamY, 2, postH)
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - 25, beamY, 50, 5)
  g.fillStyle(WOOD_LIGHT, 1)
  g.fillRect(sx - 25, beamY - 2, 50, 2.5)

  // 辘轳筒：横卧的圆柱 + 两端的轴头 + 摇把
  const drumY = beamY + 9
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - 14, drumY, 28, 10)
  g.fillStyle(WOOD_LIGHT, 1)
  g.fillRect(sx - 14, drumY, 28, 3)
  g.fillStyle(WOOD, 1)
  g.fillEllipse(sx - 14, drumY + 5, 7, 11)
  g.fillEllipse(sx + 14, drumY + 5, 7, 11)
  // 摇把：轴头挑出一截再折下去，L 形才看得出是「能摇的」
  g.lineStyle(3, WOOD_DARK, 1)
  g.beginPath()
  g.moveTo(sx + 16, drumY + 5)
  g.lineTo(sx + 24, drumY + 2)
  g.lineTo(sx + 24, drumY + 12)
  g.strokePath()
  // 井绳：从筒上垂进井口
  g.lineStyle(1.2, ROPE, 0.9)
  g.lineBetween(sx + 2, drumY + 8, sx + 2, top - 1)

  // 木桶：搁在井台上，桶箍两道
  const bs = rng() < 0.5 ? -1 : 1
  const bx = sx + bs * 26
  g.fillStyle(WOOD, 1)
  g.fillPoints([
    P(bx - 7, groundSy - 6), P(bx + 7, groundSy - 6),
    P(bx + 5.5, groundSy + 3), P(bx - 5.5, groundSy + 3),
  ], true)
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(bx - 7, groundSy - 7, 14, 2)
  g.lineStyle(1, 0x3b2a19, 0.9)
  g.lineBetween(bx - 6.4, groundSy - 2, bx + 6.4, groundSy - 2)
  g.lineStyle(1.2, WOOD_DARK, 0.9)
  g.beginPath()
  g.moveTo(bx - 6, groundSy - 7)
  g.lineTo(bx, groundSy - 12)
  g.lineTo(bx + 6, groundSy - 7)
  g.strokePath()
}

/**
 * 草垛 / 柴堆 —— 圆锥形的秸秆堆。竹林、村口、营帐边都成立，
 * 是最便宜的「有人住」信号，而且圆锥形在一堆方盒子里很跳。
 *
 * 几何：底缘不是直线，而是**朝前弓下去的弧**（前缘 y 比站立点低，
 * 因为站立点是足迹中心，前沿在它前面），所以它像坐在地上。
 * 先铺一整个暗秸秆钟形体，再叠一个偏左的亮钟形当受光面，然后撒斜向草纹、
 * 沿底缘压一条暗窄带、两道捆绳、顶上一撮翘草、脚边几根散草。
 */
export function strawStack(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  const h = 42 + rng() * 12
  const r = 20 + rng() * 4
  const apexY = groundSy - h

  groundShadow(g, sx, groundSy + 3, r + 3, r * 0.75, 0.3)

  /**
   * 垛体：顶点 + **外凸的腰线** + 一条朝前弓下去的底缘。
   * 腰不凸就是一个直边三角形，和营帐的帐顶撞脸——第一版正是这个毛病。
   */
  const bell = (
    apexDx: number, apexDy: number, left: number, right: number,
  ): Phaser.Geom.Point[] => {
    const pts = [P(sx + apexDx, apexY + apexDy)]
    pts.push(P(sx + right * 0.72, groundSy - h * 0.4))
    const steps = 8
    for (let i = 0; i <= steps; i++) {
      const bx = right - ((right - left) * i) / steps
      const k = bx / r
      pts.push(P(sx + bx, groundSy + 8 * Math.sqrt(Math.max(0, 1 - k * k))))
    }
    pts.push(P(sx + left * 0.72, groundSy - h * 0.4))
    return pts
  }

  g.fillStyle(STRAW_DARK, 1)
  g.fillPoints(bell(0, 0, -r, r), true)
  g.fillStyle(STRAW, 1)
  g.fillPoints(bell(-2, 4, -r + 2, r * 0.35), true)

  // 草纹：一层一层压上去的秸秆，斜线要密，稀了就读成一块布
  for (let i = 0; i < 30; i++) {
    const t = 0.08 + rng() * 0.88
    const s = rng() < 0.5 ? -1 : 1
    const x0 = sx + s * r * (0.15 + t * 0.72) * rng()
    const y0 = groundSy - h * (1 - t) - 2
    g.lineStyle(1, i % 3 === 0 ? STRAW_HI : 0x7e6830, 0.65)
    g.lineBetween(x0, y0, x0 + s * (4 + rng() * 6), y0 + 5 + rng() * 6)
  }
  // 垛脚一圈暗边：沿底缘的一条窄带，让草垛坐进地里而不是浮在草皮上
  const baseY = (bx: number): number => {
    const k = bx / r
    return groundSy + 8 * Math.sqrt(Math.max(0, 1 - k * k))
  }
  const skirt: Phaser.Geom.Point[] = []
  for (let i = 0; i <= 8; i++) {
    const bx = -r + (2 * r * i) / 8
    skirt.push(P(sx + bx, baseY(bx)))
  }
  for (let i = 8; i >= 0; i--) {
    const bx = -r + (2 * r * i) / 8
    skirt.push(P(sx + bx * 0.94, baseY(bx) - 9))
  }
  g.fillStyle(0x6f5a26, 0.4)
  g.fillPoints(skirt, true)

  // 捆绳：横过草垛的两道弓形，三段折线足够
  for (const ht of [0.38, 0.62]) {
    const ry = groundSy - h * ht
    g.lineStyle(1.5, 0x8b6f3a, 0.9)
    g.beginPath()
    g.moveTo(sx - r * (0.78 - ht * 0.4), ry - 2)
    g.lineTo(sx, ry + 3)
    g.lineTo(sx + r * (0.78 - ht * 0.4), ry - 2)
    g.strokePath()
  }

  // 顶上翘出来的一撮：短而密。挑得又长又散会读成两根天线
  g.lineStyle(1.2, STRAW_HI, 0.9)
  for (let i = 0; i < 6; i++) {
    g.lineBetween(sx + (rng() - 0.5) * 4, apexY + 3, sx + (rng() - 0.5) * 11, apexY - 3 - rng() * 5)
  }
  g.lineStyle(1, STRAW_DARK, 0.85)
  for (let i = 0; i < 5; i++) {
    const x0 = sx + (rng() - 0.5) * (r * 2.6)
    const y0 = groundSy + 2 + rng() * 6
    g.lineBetween(x0, y0, x0 + (rng() - 0.5) * 12, y0 + (rng() - 0.5) * 3)
  }
}

/**
 * 鹿角木栅 —— 一段拒马栅栏。Sprites.ts 里的 chevalDeFrise 是**单个**拒马，
 * 这个是连成一线的三组，用来封路口、围营地，占宽 120px 左右。
 *
 * 几何：三组交叉削尖木桩（高低由 rng 抖一点，太齐会像栅栏模型）+ 两道贯通的
 * 横杆（上杆在桩前、下杆压低）+ 交叉点的绑绳。阴影是一条扁长椭圆，
 * 不是三个圆——它读作一整段障碍物。
 */
export function antlerFence(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  const step = 42
  const half = 60

  // 阴影要扁：第一版给了 24 的纵向半径（投影后 28px 高），
  // 一条栅栏底下压着个大黑椭圆，整段就读成了一堆散柴
  g.fillStyle(SHADOW, 0.2)
  g.fillEllipse(sx, groundSy + 2, (half + 6) * 2, 9 * Y_SCALE * 2)

  // 三组交叉桩。桩要够高（38-44px，接近玩家的 48）才像拦人的东西
  const tops: number[] = []
  for (let i = -1; i <= 1; i++) {
    const x = sx + i * step
    const h = 38 + rng() * 6
    tops.push(h)
    const spread = 11
    g.lineStyle(4, WOOD_DARK, 1)
    g.lineBetween(x + spread, groundSy - 1, x - spread, groundSy - h)
    g.lineStyle(4, WOOD, 1)
    g.lineBetween(x - spread, groundSy - 1, x + spread, groundSy - h)
    // 削尖的头：顺着桩的方向挑出去一小截
    g.fillStyle(WOOD_LIGHT, 1)
    g.fillTriangle(x + spread + 2, groundSy - h - 6, x + spread - 2, groundSy - h + 2, x + spread + 4, groundSy - h + 1)
    g.fillStyle(WOOD_DARK, 1)
    g.fillTriangle(x - spread - 2, groundSy - h - 6, x - spread + 2, groundSy - h + 2, x - spread - 4, groundSy - h + 1)
  }

  // 两道贯通的横杆：**必须是一条直的长线**，这是「一段栅栏」和「一堆柴」
  // 的分界。上杆压在交叉点上（亮，朝人），下杆贴桩脚（暗，在后）
  const midH = (tops[0] + tops[1] + tops[2]) / 3
  g.lineStyle(3, WOOD_DARK, 1)
  g.lineBetween(sx - half + 3, groundSy - 9, sx + half - 3, groundSy - 8)
  g.lineStyle(3.5, WOOD_LIGHT, 1)
  g.lineBetween(sx - half, groundSy - midH * 0.5, sx + half, groundSy - midH * 0.5 + 2)

  // 绑绳：横杆与桩的交点各缠一圈，交代「谁绑在谁上」。
  // 淡一点——第一版 0.85 的亮麻绳在暗木头上是三个刺眼的白叉
  for (let i = -1; i <= 1; i++) {
    const x = sx + i * step
    g.lineStyle(1.2, ROPE, 0.5)
    g.lineBetween(x - 3, groundSy - midH * 0.5 - 2, x + 3, groundSy - midH * 0.5 + 3)
    g.lineBetween(x - 2.5, groundSy - midH * 0.5 + 2.5, x + 2.5, groundSy - midH * 0.5 - 2)
  }
}

/**
 * 货郎摊 —— 中心村里唯一一个能交易的地方，见 shared/npc.ts。
 *
 * 它和这个库里其它道具有一条不同：**别的道具是背景，它是要被走过去点开的**。
 * 所以画法上刻意做了三件让它「跳出来」的事：唯一一顶红布篷（全场最饱和的
 * 红只此一处）、摊面上摆着看得清的货、篷角挂一盏亮着的灯。低饱和的村子里
 * 一块红布是最省事的「这儿有东西」。
 *
 * 几何自后向前：撑杆 → 篷布 → 货郎（上半身，下半身被摊面挡住）→ 摊面 →
 * 摊上的货 → 挂灯。顺序错了会出现「人站在自己的桌子前面」。
 */
export function merchantStall(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  groundShadow(g, sx, groundSy, 36, 22, 0.3)

  const halfW = 30
  // 摊面高度。比人的腰略低，这样人形露出来的部分够多，读得出「有个人在」
  const deskY = groundSy - 24

  // 1. 两根撑杆。压在篷布之下，露出来的只有摊面以下那截
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - halfW - 2, groundSy - 62, 4, 62)
  g.fillRect(sx + halfW - 2, groundSy - 62, 4, 62)

  // 2. 篷布。前沿低、后沿高，做出往前搭的坡；正面比顶面暗一档
  const eave = groundSy - 54
  const ridge = groundSy - 66
  g.fillStyle(SHU_RED, 1)
  g.fillPoints([
    P(sx - halfW - 9, eave), P(sx + halfW + 9, eave),
    P(sx + halfW + 4, ridge), P(sx - halfW - 4, ridge),
  ], true)
  // 前沿的垂布，两个尖角。平直的一条边读作纸板
  g.fillStyle(SHU_RED, 1)
  for (let i = -1; i <= 1; i++) {
    const x = sx + i * (halfW + 3)
    g.fillPoints([P(x - 8, eave), P(x + 8, eave), P(x, eave + 9)], true)
  }
  g.fillStyle(0x000000, 0.22)
  g.fillRect(sx - halfW - 9, eave - 2.5, (halfW + 9) * 2, 3)
  // 篷上一道金边，蜀地商幌的样子
  g.fillStyle(SHU_GOLD, 0.85)
  g.fillRect(sx - halfW - 7, eave - 6, (halfW + 7) * 2, 2)

  // 3. 货郎。只画上半身：袍子 + 脑袋 + 斗笠，腰以下被摊面挡住
  const headY = deskY - 26
  g.fillStyle(0x4a5a72, 1)
  g.fillRect(sx - 9, headY + 6, 18, 22)          // 袍身
  g.fillStyle(0x5d6f8b, 1)
  g.fillRect(sx - 9, headY + 6, 7, 22)           // 受光的一侧
  g.fillStyle(0xd8b48c, 1)
  g.fillCircle(sx, headY, 7)                     // 头
  g.fillStyle(STRAW, 1)                          // 斗笠
  g.fillPoints([P(sx - 14, headY - 3), P(sx + 14, headY - 3), P(sx, headY - 13)], true)
  g.fillStyle(STRAW_DARK, 0.8)
  g.fillRect(sx - 14, headY - 3, 28, 2)

  // 4. 摊面：正面暗、顶面亮。顶面往后收窄，俯视角下才像一块躺着的板
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - halfW, deskY, halfW * 2, 24)
  g.fillStyle(WOOD, 1)
  g.fillPoints([
    P(sx - halfW, deskY), P(sx + halfW, deskY),
    P(sx + halfW - 5, deskY - 9), P(sx - halfW + 5, deskY - 9),
  ], true)
  g.fillStyle(WOOD_LIGHT, 0.7)
  g.fillRect(sx - halfW + 5, deskY - 9, (halfW - 5) * 2, 2)

  // 5. 摊上的货：三只陶罐 + 两卷布。位置随 rng 微调，但件数固定 ——
  //    件数随机的话会出现空摊，那读作「没开张」
  for (let i = 0; i < 3; i++) {
    const x = sx - 18 + i * 15 + (rng() - 0.5) * 3
    const top = deskY - 9
    g.fillStyle(0x6b4a35, 1)
    g.fillEllipse(x, top - 3, 11, 12)
    g.fillStyle(0x8a6349, 1)
    g.fillEllipse(x - 1.5, top - 5, 6, 6)
    g.fillStyle(CANVAS_DARK, 1)
    g.fillRect(x - 3, top - 9, 6, 3)
  }
  for (let i = 0; i < 2; i++) {
    const x = sx + 10 + i * 11
    g.fillStyle(CANVAS, 1)
    g.fillRect(x - 5, deskY - 15, 10, 7)
    g.fillStyle(CANVAS_SHADE, 1)
    g.fillRect(x - 5, deskY - 10, 10, 2)
  }

  // 6. 篷角的挂灯。夜里也认得出这个摊子在哪
  const lx = sx + halfW + 4
  g.fillStyle(GLOW, 0.16)
  g.fillEllipse(lx, eave + 12, 34, 34 * Y_SCALE)
  g.lineStyle(1.2, WOOD_DARK, 1)
  g.lineBetween(lx, eave, lx, eave + 6)
  g.fillStyle(SHU_RED, 1)
  g.fillEllipse(lx, eave + 11, 13, 15)
  g.fillStyle(GLOW, 0.9)
  g.fillEllipse(lx, eave + 11, 7, 9)
}

/**
 * 悬赏木牌 —— 中心村的第二个可交互物，见 shared/bounty.ts。
 *
 * 和货郎摊一样要「跳出来」，但用的是另一套线索：货郎靠一块红布，木牌靠
 * **贴满的告示纸**。一块空木板读作栅栏的一段；贴了三张纸、纸上有横线（字），
 * 才读得出是块布告栏。
 *
 * 几何自后向前：两根立柱 → 板面 → 顶檐 → 告示纸 → 压角的石头。
 */
export function noticeBoard(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  groundShadow(g, sx, groundSy, 26, 16, 0.3)

  const halfW = 26
  const top = groundSy - 74
  const bottom = groundSy - 18

  // 立柱。露在板面两侧之外，读得出板是钉在柱子上的
  g.fillStyle(WOOD_DARK, 1)
  g.fillRect(sx - halfW + 2, groundSy - 78, 6, 78)
  g.fillRect(sx + halfW - 8, groundSy - 78, 6, 78)

  // 板面：正面暗、上沿亮一档
  g.fillStyle(WOOD, 1)
  g.fillRect(sx - halfW, top, halfW * 2, bottom - top)
  g.fillStyle(WOOD_LIGHT, 1)
  g.fillRect(sx - halfW, top, halfW * 2, 3)
  // 木纹：三道竖线，间距不等，等距的读作瓷砖
  g.lineStyle(1, WOOD_DARK, 0.35)
  for (const t of [0.28, 0.52, 0.79]) {
    g.lineBetween(sx - halfW + halfW * 2 * t, top + 4, sx - halfW + halfW * 2 * t, bottom)
  }

  // 顶檐：出檐的一片小茅顶，挡雨。也是「这块板有人管」的线索
  g.fillStyle(THATCH, 1)
  g.fillPoints([
    { x: sx - halfW - 7, y: top }, { x: sx + halfW + 7, y: top },
    { x: sx + halfW + 2, y: top - 9 }, { x: sx - halfW - 2, y: top - 9 },
  ], true)
  g.fillStyle(THATCH_DARK, 0.85)
  g.fillRect(sx - halfW - 7, top - 1.5, (halfW + 7) * 2, 2.5)

  // 告示纸三张，位置略错开。纸上的横线就是「字」——
  // 这个尺寸下画不出真的字，几道线是唯一读得出「上面写着东西」的办法
  for (let i = 0; i < 3; i++) {
    const px = sx - 17 + i * 17 + (rng() - 0.5) * 3
    const py = top + 8 + (rng() - 0.5) * 5
    g.fillStyle(0xefe3c4, 0.95)
    g.fillRect(px - 6, py, 12, 20)
    g.fillStyle(SHU_RED, 0.8)
    g.fillRect(px - 6, py, 12, 2.5)
    g.lineStyle(1, 0x6b6152, 0.6)
    for (let k = 0; k < 4; k++) g.lineBetween(px - 4, py + 6 + k * 3.2, px + 4, py + 6 + k * 3.2)
  }

  // 板脚压着的两块石头
  g.fillStyle(STONE_DARK, 1)
  g.fillEllipse(sx - halfW + 4, groundSy - 2, 14, 8)
  g.fillEllipse(sx + halfW - 6, groundSy - 1, 11, 7)
  g.fillStyle(STONE, 1)
  g.fillEllipse(sx - halfW + 3, groundSy - 4, 10, 5)
}

/**
 * 按环分的道具清单。摆放（挑哪个、摆在哪、间距多少）由布局层决定，
 * 这里只表达「这一环适合出现什么」——挑错东西比摆错位置更破坏读图。
 */

/** 外环古迹残垣：荒废、无人管，石作断了、树死了，只有石灯还有人点 */
export const RUINS_PROPS: PropFn[] = [brokenStele, deadTree, stoneLantern, hitchingPost]

/**
 * 四带乱石岗：谷壁脚下崩落的碎石带。**只有枯木与断碑**——
 * 那儿没人住过，井、马桩、石灯这些「有人来往」的东西一件都不该有。
 * 池子比另三带短是故意的：荒得没东西可摆，正是这一带要说的话。
 */
export const SCREE_PROPS: PropFn[] = [deadTree, brokenStele]

/** 中环溪谷：官军驻防的一段，帐子、望楼、封路的鹿角栅、堆着的秸秆 */
export const CREEK_PROPS: PropFn[] = [armyTent, watchTower, antlerFence, strawStack]

/** 内环竹林（靠中心村）：生活气——井、草垛、马桩、道旁石灯 */
export const BAMBOO_PROPS: PropFn[] = [well, strawStack, hitchingPost, stoneLantern]

/**
 * 铁匠铺 —— 一座石砌的炉、一个铁砧、一把靠着的锤。
 *
 * 和货郎摊的分别做在**三样东西**上：没有篷布（炉子要出烟，篷布会着）、
 * 主色是石与铁而不是红布、炉膛里有一团火。远远看过去一红一灰，
 * 不会认错成第二个摊子。
 *
 * 火是**静态的**：这块几何和别的道具一样烤成贴图，跳动的火焰要每帧重画，
 * 不值得为一个背景物件破例。所以火画成「炉口透出来的一片橙」，
 * 那读起来是有火，而不是「火不动」。
 */
export function smithForge(
  g: Phaser.GameObjects.Graphics, sx: number, groundSy: number, rng: () => number,
): void {
  groundShadow(g, sx, groundSy, 34, 20, 0.3)

  // 1. 炉身：一座上窄下宽的石台
  const top = groundSy - 40
  g.fillStyle(STONE_DARK, 1)
  g.fillPoints([
    P(sx - 22, groundSy), P(sx + 22, groundSy),
    P(sx + 17, top), P(sx - 17, top),
  ], true)
  g.fillStyle(STONE, 1)
  g.fillPoints([
    P(sx - 22, groundSy), P(sx - 6, groundSy),
    P(sx - 4, top), P(sx - 17, top),
  ], true)
  // 石缝：三道横线，让它读作砌起来的而不是一整块
  g.lineStyle(1, 0x3f3a33, 0.5)
  for (let i = 1; i <= 3; i++) {
    const y = groundSy - i * 10
    g.lineBetween(sx - 21 + i, y, sx + 21 - i, y)
  }

  // 2. 炉膛：一个透着火的口。**这是「铁匠」最省事的一笔**
  const mx = sx + 2
  const my = groundSy - 22
  g.fillStyle(0x1c1512, 1)
  g.fillEllipse(mx, my, 20, 15)
  g.fillStyle(0xc23a12, 1)
  g.fillEllipse(mx, my + 1, 15, 10)
  g.fillStyle(0xff7a2f, 1)
  g.fillEllipse(mx, my + 2, 10, 7)
  g.fillStyle(0xffd98a, 1)
  g.fillEllipse(mx, my + 2.5, 5, 4)
  // 炉口上方被熏黑的一片
  g.fillStyle(0x1c1512, 0.45)
  g.fillPoints([P(mx - 9, my - 7), P(mx + 9, my - 7), P(mx + 5, top + 2), P(mx - 5, top + 2)], true)

  // 3. 烟囱：一根斜出去的短管，顶上一缕静态的烟
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(sx + 12, groundSy - 58, 7, 20)
  g.fillStyle(0x9aa0a4, 0.28)
  for (let i = 0; i < 3; i++) {
    g.fillEllipse(sx + 16 + i * 3, groundSy - 62 - i * 9, 10 + i * 4, 7 + i * 3)
  }

  // 4. 铁砧：炉子左前方一块。上窄下宽再加一个尖角，那个侧影就是铁砧
  const ax = sx - 32
  const ay = groundSy - 2
  groundShadow(g, ax, ay + 2, 16, 9, 0.26)
  g.fillStyle(0x3d4247, 1)
  g.fillRect(ax - 5, ay - 10, 10, 10)
  g.fillPoints([
    P(ax - 11, ay - 18), P(ax + 9, ay - 18),
    P(ax + 7, ay - 11), P(ax - 8, ay - 11),
  ], true)
  g.fillPoints([P(ax + 9, ay - 17), P(ax + 17, ay - 14.5), P(ax + 9, ay - 12)], true)
  g.fillStyle(0x6b7278, 1)
  g.fillRect(ax - 11, ay - 18, 20, 2)

  // 5. 靠在砧边的锤，柄的角度走 rng
  const lean = 0.5 + rng() * 0.35
  g.lineStyle(2.5, WOOD, 1)
  g.lineBetween(ax + 4, ay, ax + 4 + Math.cos(lean) * 20, ay - Math.sin(lean) * 20)
  g.fillStyle(0x3d4247, 1)
  g.fillRect(ax + 2 + Math.cos(lean) * 20, ay - 6 - Math.sin(lean) * 20, 9, 6)
}
