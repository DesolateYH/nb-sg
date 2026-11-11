import Phaser from 'phaser'
import {
  pathTo, ringAt, ringRadiusAt, type MapDef, type Terrain,
} from '../../shared/map'
import { MOB_SPAWNS } from '../../shared/mobs'
import { CENTER_X, CENTER_Y, RING_INNER, RING_MID } from '../../shared/constants'
import { pavingRadiusAt } from './Backdrop'
import { cellFalloff } from './noise'
import { screenY, Y_SCALE } from './project'

/**
 * 地面细节层。底色与三环填充是 Backdrop.ts 的事，这里只管**长在地面上的东西**：
 * 地被物、踩秃的土路、村口石铺。全是装饰，一律不参与碰撞。
 *
 * 三条规矩，与 Sprites.ts 一致：
 *   1. 位置一律经 screenY()；**平铺在地上的形状纵向压 Y_SCALE**（世界里的圆
 *      在屏幕上是椭圆），**立起来的东西（草叶、荒草）不压**——压了草就趴下了。
 *   2. 随机全走 makeRng 的 LCG，每次打开画面长得一样。绝不用 Math.random()。
 *   3. 地带归属**只问 ringAt**，不自己按距离算。三环边界改成不规则形状之后
 *      这一层自动跟着变。
 *
 * 不能加载任何素材（版权），所以质感全靠「小图元 + 成簇分布」堆出来。
 */

/** 与 Backdrop.ts / Sprites.ts 同一套确定式伪随机 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

// 内环 竹林
const GRASS_MID = 0x55803d
const GRASS_LIGHT = 0x6fa04a
const LEAF_DRY = 0x8b7a3c
const TWIG = 0x4f7a3a
// 中环 溪谷
const GRAVEL = 0x6f6144
const PEBBLE = 0x9d937a
const PEBBLE_TOP = 0xb7ad91
const CRACK = 0x5d5133
// 外环 古迹
const BRICK = 0x9b9483
const BRICK_DARK = 0x5c574c
const TILE = 0x7d5548
const TILE_LIGHT = 0xa5735d
const WEED = 0x8f8449
const WEED_LIGHT = 0xa8a066
// 第四带 乱石岗：青灰的碎石。**不带暖色** —— 暖色的砖瓦属于「有人来过」，
// 而这一带说的正是没人来过（见 4b50b3c 的设计）。色系与 Sprites.ts 给
// 乱石岗圆石用的 0x3f4547 / 0x77807f 保持一致
const STONE = 0x77807f
const STONE_DARK = 0x3f4547
const STONE_TOP = 0x9aa1a2
// 村口石铺
const COBBLE = 0x8a8272
const COBBLE_DARK = 0x5f5a4e

/** 大块色斑，一深一浅。铺在最底下打断底色的一片纯色 */
const MOTTLE: Record<Terrain, readonly [number, number]> = {
  bamboo: [0x3a5b2b, 0x557f3b],
  creek: [0x796a48, 0x9b8c66],
  // 古迹带的两档故意拉得比另两环开（0x4e4b44 ↔ 0x8f8a78）：
  // 那一环的底色是中灰，色斑对比小的话整片读作一块水泥地。
  // 另两环的底色本身有彩度，小对比就够。
  ruins: [0x4e4b44, 0x8f8a78],
  // 乱石岗：碎石本来就是深浅斑驳的，两档拉到最开
  scree: [0x3c4143, 0x7c8385],
}

/**
 * 三环的底色。**这份值必须与 Backdrop.ts 的 RING_FILL 一致**——
 * 交界处要拿邻环的底色往这边掺，才软得下来。Backdrop 没导出它们，
 * 这里重抄一份；改底色时两处一起改。
 */
const RING_BASE: Record<Terrain, number> = {
  bamboo: 0x466b34,
  creek: 0x8a7a55,
  ruins: 0x6e6a5f,
  scree: 0x565b5c,
}

/**
 * 土路颜色。**每环各一个，都明显比该环的底色浅**，不然路会看不见——
 * 砂地那环尤其要拉开，第一版取 0xa1906a，在 0x8a7a55 的砂上几乎糊掉了。
 */
const PATH_TINT: Record<Terrain, number> = {
  bamboo: 0x87703f,  // 底色是暗绿的草，露出来的土显得亮
  creek: 0xb2a179,   // 底色本来就是砂，得再浅一档半才看得出被踩过
  ruins: 0x9b937e,   // 底色是灰石板，取偏黄的浅灰
  scree: 0x828a8b,   // 底色是青灰碎石，路是被踩平的那一条浅带
}

/**
 * 环的归属按**抖动后的坐标**去问 ringAt：离边界远的点抖了也还在原环，
 * 贴着边界的点则随机落到两侧，交界处就自然糊成一条掺杂带，
 * 而不是一刀切。抖动幅度即过渡带的宽度。
 */
const BLEED = 110

function terrainNear(x: number, y: number, rng: () => number): Terrain {
  return ringAt(x + (rng() - 0.5) * BLEED, y + (rng() - 0.5) * BLEED)
}

/**
 * 交界带：往两侧互相掺对方的**底色**，把两个色块之间那条干净的边咬碎。
 *
 * 边界在哪儿完全由 ringAt 说了算：采样点与它偏移 d 之后的点分属两环，
 * 这个点就在边界附近，于是在这儿盖一块邻环底色的斑。三环边界改成不规则
 * 形状之后这段不用动一个字。斑的半径故意做成偏小的分布（rng²），
 * 大块少、小块多，看着才像互相咬进去的犬牙，而不是一排圆点。
 */
function drawSeams(g: Phaser.GameObjects.Graphics, map: MapDef, rng: () => number): void {
  for (let i = 0; i < 4600; i++) {
    const x = rng() * map.width
    const y = rng() * map.height
    const a = rng() * Math.PI * 2
    const d = 18 + rng() * 82
    const there = ringAt(x + Math.cos(a) * d, y + Math.sin(a) * d)
    if (there === ringAt(x, y)) continue
    const r = 7 + rng() * rng() * 26
    g.fillStyle(RING_BASE[there], 0.55 + rng() * 0.4)
    // 一处盖两三个错开的椭圆而不是一个整圆：单个圆的轮廓太规整，
    // 撒一片下来是一排圆点；错开叠起来才像互相咬进去的边
    const lobes = 2 + Math.floor(rng() * 3)
    for (let k = 0; k < lobes; k++) {
      const ox = (rng() - 0.5) * r * 1.3
      const oy = (rng() - 0.5) * r * 1.3
      const rr = r * (0.55 + rng() * 0.45)
      g.fillEllipse(x + ox, screenY(y + oy), rr * 2, rr * 2 * Y_SCALE, 10)
    }
  }
}

// ---------- 地被物：一个 item 就是地上的一小撮东西 ----------

/** 草簇：三片立着的叶子。立着的东西不压 Y_SCALE */
function grassTuft(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const h = 5 + rng() * 6
  g.lineStyle(1, rng() < 0.45 ? GRASS_LIGHT : GRASS_MID, 0.7)
  g.lineBetween(x, sy, x - 2 - rng() * 2.5, sy - h * 0.75)
  g.lineBetween(x, sy, x + (rng() - 0.5) * 2, sy - h)
  g.lineBetween(x, sy, x + 2 + rng() * 2.5, sy - h * 0.8)
}

/** 落叶：平铺在地上的一小片斜三角 */
function fallenLeaf(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const w = 3 + rng() * 4
  g.fillStyle(LEAF_DRY, 0.35 + rng() * 0.3)
  g.fillTriangle(
    x - w, sy,
    x + w * 0.7, sy - w * 0.4 * Y_SCALE,
    x + w, sy + w * 0.5 * Y_SCALE,
  )
}

/** 竹枝：一根躺在地上的细枝，两头各一片叶。躺着的东西压 Y_SCALE */
function bambooTwig(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const len = 7 + rng() * 8
  const a = rng() * Math.PI * 2
  const dx = Math.cos(a) * len
  const dy = Math.sin(a) * len * Y_SCALE
  g.lineStyle(1.5, TWIG, 0.6)
  g.lineBetween(x, sy, x + dx, sy + dy)
  g.fillStyle(GRASS_LIGHT, 0.5)
  g.fillTriangle(x + dx, sy + dy, x + dx * 1.4, sy + dy * 1.4 - 2, x + dx * 1.1, sy + dy * 1.1 + 2)
}

/** 砂砾：两三粒极小的深色点 */
function gravel(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  g.fillStyle(GRAVEL, 0.35 + rng() * 0.25)
  const n = 2 + Math.floor(rng() * 3)
  for (let i = 0; i < n; i++) {
    g.fillRect(x + (rng() - 0.5) * 9, sy + (rng() - 0.5) * 9 * Y_SCALE, 2, 2)
  }
}

/** 卵石：足迹是圆的所以画椭圆，再在顶上点一道高光当受光面 */
function pebble(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const w = 5 + rng() * 7
  g.fillStyle(PEBBLE, 0.7)
  g.fillEllipse(x, sy, w, w * Y_SCALE + 1.5, 10)
  g.fillStyle(PEBBLE_TOP, 0.55)
  g.fillRect(x - w * 0.22, sy - w * 0.3 * Y_SCALE - 1, w * 0.45, 1.5)
}

/** 干裂泥地：一条折三下的裂缝 */
function mudCrack(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  g.lineStyle(1, CRACK, 0.3 + rng() * 0.2)
  let px = x
  let py = sy
  for (let i = 0; i < 3; i++) {
    const nx = px + (rng() - 0.5) * 16
    const ny = py + (rng() - 0.5) * 16 * Y_SCALE
    g.lineBetween(px, py, nx, ny)
    px = nx
    py = ny
  }
}

/** 风砂纹：几道顺着一个方向的浅色细纹，中环最缺的就是这种大尺度走向 */
function siltStreak(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const a = rng() * Math.PI * 2
  const len = 14 + rng() * 22
  const dx = Math.cos(a) * len
  const dy = Math.sin(a) * len * Y_SCALE
  g.lineStyle(1.5, PEBBLE_TOP, 0.22 + rng() * 0.16)
  for (let i = 0; i < 3; i++) {
    const off = (i - 1) * 3.5
    g.lineBetween(x - off * Math.sin(a), sy + off * Math.cos(a) * Y_SCALE,
      x + dx - off * Math.sin(a), sy + dy + off * Math.cos(a) * Y_SCALE)
  }
}

/** 碎砖：歪着躺的一块四边形，前沿压一道暗边当厚度 */
function brickChip(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const w = 6 + rng() * 8
  const h = 3 + rng() * 2.5
  g.fillStyle(BRICK, 0.6 + rng() * 0.25)
  g.fillPoints([
    new Phaser.Geom.Point(x, sy),
    new Phaser.Geom.Point(x + w, sy - 1 - rng() * 2),
    new Phaser.Geom.Point(x + w, sy + h),
    new Phaser.Geom.Point(x, sy + h + 1),
  ], true)
  g.fillStyle(BRICK_DARK, 0.45)
  g.fillRect(x, sy + h, w, 1.2)
}

/** 瓦片：陶色的一小片弧面，颜色是外环唯一的暖色，一眼认得出是人造物 */
function roofTile(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const w = 9 + rng() * 7
  // 陶色在灰底上很跳，浓度压到 0.5 上下——第一版给 0.6 撒下来像一地彩纸屑
  g.fillStyle(TILE, 0.4 + rng() * 0.12)
  g.fillEllipse(x, sy, w, w * 0.42, 10)
  g.lineStyle(1, TILE_LIGHT, 0.32)
  g.lineBetween(x - w * 0.35, sy - 1.5, x + w * 0.35, sy - 1.5)
}

/** 碎石片：乱石岗的地被物。和碎砖同一形制（多边形带一道暗边），色系走青灰 */
function stoneChip(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const w = 5 + rng() * 7
  const h = 3 + rng() * 2.5
  g.fillStyle(rng() < 0.5 ? STONE : STONE_DARK, 0.5 + rng() * 0.3)
  g.fillPoints([
    new Phaser.Geom.Point(x, sy),
    new Phaser.Geom.Point(x + w, sy - 1 - rng() * 2),
    new Phaser.Geom.Point(x + w * 0.85, sy + h),
    new Phaser.Geom.Point(x - w * 0.1, sy + h + 1),
  ], true)
  g.fillStyle(0x2f3336, 0.4)
  g.fillRect(x, sy + h, w, 1.2)
}

/** 乱石岗的卵石：与溪谷的卵石同一形制（椭圆 + 顶上一道高光），色系走青灰 */
function screePebble(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const w = 4 + rng() * 6
  g.fillStyle(STONE, 0.6)
  g.fillEllipse(x, sy, w, w * Y_SCALE + 1.5, 10)
  g.fillStyle(STONE_TOP, 0.5)
  g.fillRect(x - w * 0.22, sy - w * 0.3 * Y_SCALE - 1, w * 0.45, 1.5)
}

/** 荒草：比内环的草更高更黄，向一侧倒 */
function dryWeed(g: Phaser.GameObjects.Graphics, x: number, sy: number, rng: () => number): void {
  const h = 7 + rng() * 7
  const lean = (rng() - 0.5) * 7
  g.lineStyle(1, rng() < 0.4 ? WEED_LIGHT : WEED, 0.65)
  const blades = 3 + Math.floor(rng() * 2)
  for (let i = 0; i < blades; i++) {
    const k = (i / (blades - 1) - 0.5) * 2
    g.lineBetween(x + k * 2.5, sy, x + lean + k * 5, sy - h * (0.7 + rng() * 0.4))
  }
}

/** 一撮地被物。挑什么由所在环决定 */
function groundItem(
  g: Phaser.GameObjects.Graphics, t: Terrain, x: number, sy: number, rng: () => number,
): void {
  const r = rng()
  if (t === 'bamboo') {
    if (r < 0.55) grassTuft(g, x, sy, rng)
    else if (r < 0.85) fallenLeaf(g, x, sy, rng)
    else bambooTwig(g, x, sy, rng)
    return
  }
  if (t === 'creek') {
    if (r < 0.4) gravel(g, x, sy, rng)
    else if (r < 0.68) pebble(g, x, sy, rng)
    else if (r < 0.86) mudCrack(g, x, sy, rng)
    else siltStreak(g, x, sy, rng)
    return
  }
  if (t === 'scree') {
    // 乱石岗只有石头：碎砖与瓦片意味着「有人来过」，而这一带说的正是没人来过。
    // 原来这里落进下面古迹带那一支，外环于是被撒了一片暖色砖瓦
    if (r < 0.42) stoneChip(g, x, sy, rng)
    else if (r < 0.68) screePebble(g, x, sy, rng)
    else if (r < 0.9) dryWeed(g, x, sy, rng)
    else stoneChip(g, x, sy, rng)
    return
  }
  if (r < 0.42) brickChip(g, x, sy, rng)
  else if (r < 0.62) roofTile(g, x, sy, rng)
  else if (r < 0.9) dryWeed(g, x, sy, rng)
  else gravel(g, x, sy, rng)
}

// ---------- 踩秃的土路 ----------

/** 一个路印。r 是世界半径，a 是这一印的浓度 */
interface Stamp { x: number; y: number; r: number; a: number }

/**
 * 村口通往刷怪点的路。走向直接用 pathTo 的寻路结果——
 * 这样路天然绕开障碍，不会一头撞进断墙里，而且改了地图路自己会跟着走。
 *
 * 每隔 STEP 盖一个椭圆印子，横向按两个不同周期的正弦推开（一条走歪的路，
 * 而不是一条直的沟），半径沿路收窄、浓度沿路变淡：越靠村口越是被踩秃的，
 * 越到荒野越只剩一点痕迹。
 */
const STEP = 8
/** 村口那一圈是石铺，路从石铺外沿起 */
const VILLAGE_R = 175
/** 路的末端在这段距离内淡出。不淡的话路会在刷怪点旁边齐齐断掉，像截了一段 */
const TAIL_FADE = 150

function buildPath(map: MapDef, tx: number, ty: number, phase: number): Stamp[] {
  const legs = pathTo(map, map.spawnX, map.spawnY, tx, ty)
  if (legs.length === 0) return []
  const pts = [{ x: map.spawnX, y: map.spawnY }, ...legs]

  let total = 0
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
  }
  if (total < 1) return []

  const out: Stamp[] = []
  let walked = 0
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    if (len < 1) continue
    const ux = (b.x - a.x) / len
    const uy = (b.y - a.y) / len
    for (let s = 0; s < len; s += STEP) {
      const t = walked + s
      const k = t / total
      const lat = Math.sin(t * 0.013 + phase) * 11 + Math.sin(t * 0.041 + phase * 2.3) * 4.5
      const x = a.x + ux * s - uy * lat
      const y = a.y + uy * s + ux * lat
      if (Math.hypot(x - map.spawnX, y - map.spawnY) < VILLAGE_R) continue
      out.push({
        x, y,
        r: 16 - 5 * k + Math.sin(t * 0.06 + phase * 1.7) * 2.5,
        // 远端衰减别做太狠：0.2 → 0.1 那一版在外环的砂地与石板上几乎看不见了
        a: (0.24 - 0.08 * k) * Math.min(1, (total - t) / TAIL_FADE),
      })
    }
    walked += len
  }
  return out
}

/**
 * 路印铺开。印子彼此重叠，浓度叠加出「中间秃、边上散」的渐变，
 * 单个椭圆的弧边就是路的不规则边缘，不用另外画轮廓。
 */
function drawPath(g: Phaser.GameObjects.Graphics, stamps: Stamp[], rng: () => number): void {
  for (let i = 0; i < stamps.length; i++) {
    const s = stamps[i]
    g.fillStyle(PATH_TINT[ringAt(s.x, s.y)], s.a)
    g.fillEllipse(s.x, screenY(s.y), s.r * 2, s.r * 2 * Y_SCALE, 10)
    // 路面上零星的碎石与车辙：隔几印来一粒，太密就成了铺石路
    if (i % 8 !== 0) continue
    g.fillStyle(GRAVEL, 0.3)
    const gx = s.x + (rng() - 0.5) * s.r * 1.2
    const gy = s.y + (rng() - 0.5) * s.r * 1.2
    g.fillRect(gx, screenY(gy), 2 + rng() * 2, 2)
  }
}

// ---------- 入口 ----------

/**
 * 色斑数量与地被物簇数。
 *
 * 图放大到 4800×4800 之后**数量没有跟着翻**，这是知情的取舍：一屏
 * （1280×720 屏幕 = 1280×1200 世界像素，占全图 6.7%）现在约十五来块色斑、
 * 三十来簇地被物（2400 那一版是三十来块 / 七十来簇）。翻到 880/1760 能把
 * 密度补回原来的水平，但地面细节的绘制指令会翻倍（现在已是六万多条，
 * 还要按 24 块贴图各重放一遍），开局烘烤的卡顿也跟着翻倍 —— 那一屏的
 * 观感已经靠颗粒、交界带与地被物簇撑住了，不值得为「再密一点」付这个钱。
 */
const MOTTLES = 220
const CLUSTERS = 440

/**
 * 中环的**河床砾石带**。
 *
 * 上一版这一带只是「浅色地上乱撒石子」——砾石是各向同性铺开的，没有方向感，
 * 一整条环读起来是一片平的黄砂。真的溪谷底部是有走向的：水顺着谷底流，
 * 砾石被冲成一道道**顺流的长条**。
 *
 * 走向取该方位上环的**切向**（径向转 90°）——主溪本身就是沿切向铺开的一段弧，
 * 所以顺着切向拉出来的砾石带正好和水道同向。
 */
function riverbed(g: Phaser.GameObjects.Graphics, rng: () => number): void {
  for (let i = 0; i < 260; i++) {
    const a = rng() * Math.PI * 2
    const ri = ringRadiusAt(RING_INNER, a)
    const rm = ringRadiusAt(RING_MID, a)
    // 只在中环带里，且靠中间偏多（谷底），两侧的岸上少一些
    const t = 0.12 + Math.sqrt(rng()) * 0.76
    const rad = ri + (rm - ri) * t
    const x = CENTER_X + Math.cos(a) * rad
    const y = CENTER_Y + Math.sin(a) * rad
    if (ringAt(x, y) !== 'creek') continue
    // 切向单位向量。纵向压 Y_SCALE，砾石带是躺在地面上的
    const tx = -Math.sin(a)
    const ty = Math.cos(a) * Y_SCALE
    const len = 14 + rng() * 34
    const sy = screenY(y)
    // 一道砾石带 = 三四颗沿切向排开的扁石子，比一条实线自然
    const n = 3 + Math.floor(rng() * 3)
    for (let k = 0; k < n; k++) {
      const u = (k / (n - 1) - 0.5) * len
      const w = 3 + rng() * 5
      g.fillStyle(rng() < 0.45 ? PEBBLE : GRAVEL, 0.28 + rng() * 0.22)
      g.fillEllipse(x + tx * u, sy + ty * u, w * 2.1, w * 1.1, 8)
    }
    // 十分之一带上一道更亮的水痕，读作「这里还是湿的」
    if (rng() < 0.1) {
      g.lineStyle(1.5, PEBBLE_TOP, 0.3)
      g.lineBetween(x - tx * len * 0.5, sy - ty * len * 0.5, x + tx * len * 0.5, sy + ty * len * 0.5)
    }
  }
}

/**
 * 障碍**根部**的堆积物。
 *
 * 「东西会在障碍脚下堆起来」是最能卖真实感的一笔，上一版完全没有：
 * 断墙脚下干干净净、竹丛底下没有落叶，每个障碍都像是刚摆上去的。
 *
 * 堆在**足迹的前边缘**（朝镜头那一侧）：俯视角下只有前边缘看得见，
 * 后边缘会被障碍本体挡住，画了也是白画。
 */
function debrisAtObstacles(
  g: Phaser.GameObjects.Graphics, map: MapDef, rng: () => number,
): void {
  for (const o of map.obstacles) {
    const c: { x: number; y: number } = o.shape === 'circle'
      ? { x: o.x, y: o.y }
      : { x: o.x + o.w / 2, y: o.y + o.h / 2 }
    const ring = ringAt(c.x, c.y)
    // 沿足迹前边缘撒。圆形障碍取下半圈，矩形取下边
    const span = o.shape === 'circle' ? o.r * 1.8 : o.w
    const front = o.shape === 'circle' ? o.y + o.r * 0.7 : o.y + o.h
    const n = Math.max(5, Math.round(span / 9))
    for (let i = 0; i < n; i++) {
      const x = c.x + (rng() - 0.5) * span
      const y = front + (rng() - 0.2) * 11
      const sy = screenY(y)
      if (ring === 'bamboo' && o.shape === 'circle') {
        // 竹丛脚下：厚落叶 + 断枝
        if (rng() < 0.7) fallenLeaf(g, x, sy, rng)
        else bambooTwig(g, x, sy, rng)
      } else if (ring === 'ruins') {
        // 断墙脚下：塌下来的砖与瓦
        if (rng() < 0.65) brickChip(g, x, sy, rng)
        else roofTile(g, x, sy, rng)
      } else if (ring === 'creek') {
        // 水边：湿卵石
        pebble(g, x, sy, rng)
      } else {
        // 村舍脚下：踩实的土与零星草
        if (rng() < 0.5) gravel(g, x, sy, rng)
        else grassTuft(g, x, sy, rng)
      }
    }
  }
}


/**
 * 古迹带的**残存铺石**。
 *
 * 上一版这一带只有底色 + 碎砖 + 荒草 + 瓦片，读作「一片灰土地上撒了些碎料」。
 * 缺的是**人造的规整感**：古迹之所以是古迹，靠的是「原本整齐的东西现在残缺」
 * 这个对比。散碎料只有「残缺」没有「原本整齐」。
 *
 * 所以铺几片**轴对齐的石板网格**——网格本身就是「这儿曾经是城」的全部信息量，
 * 而缺失的格子提供残缺。轴对齐而不是各片自转：一座城的坊市是同一套方向，
 * 每片各转一个角度反而读作随机撒的石头。
 */
function ruinPaving(g: Phaser.GameObjects.Graphics, map: MapDef, rng: () => number): void {
  const CELL_W = 26
  const CELL_H = 17
  const JOINT = 2.4
  // 片数从 26 提到 55：外环从 r≈950 一直铺到地图四角，占了全图六成面积，
  // 26 片撒下去平均一屏才碰到一片，等于没铺
  let placed = 0
  for (let tries = 0; tries < 1600 && placed < 55; tries++) {
    const cx = 120 + rng() * (map.width - 240)
    const cy = 120 + rng() * (map.height - 240)
    if (ringAt(cx, cy) !== 'ruins') continue
    const rx = 70 + rng() * 130
    const ry = rx * (0.5 + rng() * 0.35)
    placed++
    // 网格的相位按斑心对齐到全局格：相邻两片的石缝因此能接上，
    // 读作同一条街的两段，而不是两块各自为政的地砖
    const gx0 = Math.round((cx - rx) / CELL_W) * CELL_W
    const gy0 = Math.round((cy - ry) / CELL_H) * CELL_H
    for (let x = gx0; x < cx + rx; x += CELL_W) {
      for (let y = gy0; y < cy + ry; y += CELL_H) {
        const w = cellFalloff(x + CELL_W / 2 - cx, y + CELL_H / 2 - cy, rx, ry)
        // 门限乘 0.85：即使在斑心也留一成半的缺格，全铺满就不是废墟了
        if (rng() > w * 0.85) continue
        if (ringAt(x, y) !== 'ruins') continue
        const sy = screenY(y)
        const tone = rng() < 0.5 ? BRICK : PEBBLE
        // 浓度从 0.3~0.52 提到 0.4~0.68：0.3 压在中灰底上几乎看不出是石板
        g.fillStyle(tone, 0.4 + rng() * 0.28)
        g.fillRect(x, sy, CELL_W - JOINT, (CELL_H - JOINT) * Y_SCALE)
        // 石板前沿一道暗边：从上往下看，一块微微翘起的石板就是这样
        g.fillStyle(BRICK_DARK, 0.28)
        g.fillRect(x, sy + (CELL_H - JOINT) * Y_SCALE - 1, CELL_W - JOINT, 1.2)
        // 十分之一的石板歪一点：整片都端正读作新铺的
        if (rng() < 0.1) {
          g.fillStyle(BRICK_DARK, 0.2)
          g.fillRect(x + 1, sy + 1, CELL_W - JOINT - 2, 1)
        }
      }
    }
  }
}

/**
 * 塌落的碎石堆。
 *
 * 铺石给了「原本整齐」，焦土给了「为什么残缺」，还缺**残缺的那些东西去哪了**
 * ——一座城塌下来会在地上留成堆的碎料，而不是均匀撒开的碎屑。
 * 成堆而不是均匀撒是关键：均匀撒读作「地面有杂色」，成堆才读作「这儿塌过」。
 */
function rubblePiles(g: Phaser.GameObjects.Graphics, map: MapDef, rng: () => number): void {
  for (let tries = 0, placed = 0; tries < 900 && placed < 34; tries++) {
    const cx = 100 + rng() * (map.width - 200)
    const cy = 100 + rng() * (map.height - 200)
    if (ringAt(cx, cy) !== 'ruins') continue
    placed++
    // 堆底一层浅影，让这一堆有个「体积」
    g.fillStyle(0x000000, 0.1)
    g.fillEllipse(cx + 3, screenY(cy) + 2, 46, 46 * Y_SCALE, 12)
    const n = 9 + Math.floor(rng() * 10)
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2
      // sqrt 让石块在圆内均匀，不然全挤在堆心
      const rr = Math.sqrt(rng()) * 22
      const x = cx + Math.cos(a) * rr
      const y = cy + Math.sin(a) * rr * 0.8
      const sy = screenY(y)
      const w = 5 + rng() * 9
      const h = 3 + rng() * 3
      g.fillStyle(rng() < 0.55 ? BRICK : PEBBLE, 0.55 + rng() * 0.3)
      g.fillRect(x, sy, w, h)
      // 每块的下沿一道暗边：一堆没有阴影的方块读作马赛克
      g.fillStyle(BRICK_DARK, 0.35)
      g.fillRect(x, sy + h, w, 1.2)
    }
  }
}

/**
 * 焦土 / 灰烬斑。古迹带的第二种「曾经出过事」的痕迹。
 * 比铺石更省——几片不规则的暗斑而已，但它给了铺石一个「为什么残缺」的答案。
 */
function scorchPatches(g: Phaser.GameObjects.Graphics, map: MapDef, rng: () => number): void {
  for (let tries = 0, placed = 0; tries < 500 && placed < 18; tries++) {
    const cx = 100 + rng() * (map.width - 200)
    const cy = 100 + rng() * (map.height - 200)
    if (ringAt(cx, cy) !== 'ruins') continue
    placed++
    const r = 24 + rng() * 46
    const lobes = 3 + Math.floor(rng() * 3)
    for (let k = 0; k < lobes; k++) {
      const a = rng() * Math.PI * 2
      const d = rng() * r * 0.5
      const rr = r * (0.45 + rng() * 0.45)
      g.fillStyle(0x2b241d, 0.1 + rng() * 0.1)
      g.fillEllipse(
        cx + Math.cos(a) * d, screenY(cy + Math.sin(a) * d),
        rr * 2, rr * 2 * Y_SCALE, 12,
      )
    }
  }
}

export function drawGroundDetail(scene: Phaser.Scene, map: MapDef): Phaser.GameObjects.Graphics {
  // 深度压在实体与障碍之下，但高于 Backdrop 的 -100000，所以画在底色之上
  const g = scene.add.graphics().setDepth(-99000)
  const rng = makeRng(20260821)

  // 1. 交界带：先把两环之间那条一刀切的弧线咬碎
  drawSeams(g, map, rng)

  // 2. 大块色斑：把底色的一片纯色打碎，后面的小东西才不显得漂在上面
  for (let i = 0; i < MOTTLES; i++) {
    const x = rng() * map.width
    const y = rng() * map.height
    const r = 50 + rng() * 95
    const pair = MOTTLE[terrainNear(x, y, rng)]
    g.fillStyle(rng() < 0.5 ? pair[0] : pair[1], 0.07 + rng() * 0.09)
    g.fillEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE, 14)
  }

  // 3. 土路：先铺路，地被物再避开它
  const stamps: Stamp[] = []
  MOB_SPAWNS.forEach((sp, i) => {
    stamps.push(...buildPath(map, sp.x, sp.y, i * 1.37))
  })
  drawPath(g, stamps, rng)

  // 3.5 河床砾石带：只在中环，顺着环的切向拉，给那一大片平砂一个走向
  riverbed(g, rng)

  // 3.6 古迹带的残存铺石与焦土。**必须在地被物之前**：荒草要长在石缝里，
  //     顺序反了会变成石板压在草上，读作石板是后铺的
  scorchPatches(g, map, rng)
  ruinPaving(g, map, rng)
  // 碎石堆在铺石之后：塌下来的东西压在残存的地面上，反过来说不通
  rubblePiles(g, map, rng)

  // 4. 地被物：先撒簇心，每个簇心周围再撒一小把。均匀撒点看着像噪点，
  //    成簇才有密度的呼吸
  for (let i = 0; i < CLUSTERS; i++) {
    const cx = rng() * map.width
    const cy = rng() * map.height
    const spread = 26 + rng() * 72
    const n = 6 + Math.floor(rng() * 11)
    for (let k = 0; k < n; k++) {
      const a = rng() * Math.PI * 2
      // sqrt 让点在圆内均匀，不然全挤在簇心
      const rr = Math.sqrt(rng()) * spread
      const x = cx + Math.cos(a) * rr
      const y = cy + Math.sin(a) * rr
      if (x < 8 || y < 8 || x > map.width - 8 || y > map.height - 8) continue
      // 路上是踩秃的，长不出东西来
      let onPath = false
      for (const s of stamps) {
        if ((x - s.x) ** 2 + (y - s.y) ** 2 < (s.r * 1.15) ** 2) { onPath = true; break }
      }
      if (onPath) continue
      groundItem(g, terrainNear(x, y, rng), x, screenY(y), rng)
    }
  }

  // 5. 村口石铺：Backdrop 已经铺了一块石色的地，这里补上石块的接缝，
  //    读作「这儿是有人住的」。用 spawn 坐标而不是环——村子是一个点，不是一个环。
  //    半径走 Backdrop 导出的 pavingRadiusAt：原来这里写死 205 的圆，
  //    而底色是条不规则曲线，边上有一圈石块落到了铺石外面的草地上。
  for (let i = 0; i < 110; i++) {
    const a = rng() * Math.PI * 2
    const rr = Math.sqrt(rng()) * pavingRadiusAt(a) * 0.94
    const x = map.spawnX + Math.cos(a) * rr
    const y = map.spawnY + Math.sin(a) * rr
    const w = 9 + rng() * 10
    const sy = screenY(y)
    g.fillStyle(COBBLE, 0.3 + rng() * 0.25)
    g.fillEllipse(x, sy, w, w * Y_SCALE + 1, 10)
    g.fillStyle(COBBLE_DARK, 0.25)
    g.fillRect(x - w / 2, sy + w * 0.5 * Y_SCALE, w, 1)
  }
  // 6. 障碍根部的堆积。**放在最后**：它要盖在地被物和土路之上，
  //    「墙脚堆了一堆砖」才成立，反过来砖被草盖住就没意义了
  debrisAtObstacles(g, map, rng)
  return g
}
