import type Phaser from 'phaser'
import type { MapDef } from '../../shared/map'
import { litColor, shade, SUN_X, SUN_Y } from './light'
import { screenY, Y_SCALE } from './project'
import { tileGrid, type BakeTile } from './tiles'

/**
 * 谷壁 —— 世界边缘那圈崖。
 *
 * 在这之前，地图的边是一堵**空气墙**：`blocked()` 在 `x < r` 就返回 true，
 * `Backdrop` 把古迹带的底色铺满整张 9600×9600，图外什么都不画。走到 x=9584
 * 会突然停住，而那儿的地面和别处长得一模一样，再往外是 Phaser 的黑底。
 * 玩家读不出「这是世界的边」，只会以为自己卡住了。
 *
 * 修法不是在边上摆一排障碍 —— 那要动 `BAJUN_EAST.obstacles`，而那套坐标是
 * 离线生成器算出来、被 tests/map.test.ts 三条硬约束验过的（零孤岛、巡逻圆
 * 净空、刷怪点地带对应）。这里换个思路：**碰撞一个字不改，把已经存在的那条
 * 边画出来**。谷壁整个长在图外，内壁面正好压在 x=0 / x=W / y=0 / y=H 上，
 * 于是「看得见的墙根」与「走不过去的那条线」是同一条，天然不会错位。
 *
 * 代价是摄像机边界要放宽 RIM_DEPTH（见 rimCameraBounds）——不放宽的话
 * 图外的东西永远在镜头之外，等于没画。放宽之后走到边上，角色会偏离屏幕中心，
 * 空出来的那一侧正好是谷壁。
 *
 * **本文件不出现 Phaser 的运行时值**，几何部分能在 node 环境下单测，
 * 与 water.ts / bambooLayout.ts 同一套路。
 */

/**
 * 谷壁往图外伸出多远（世界像素）。摄像机边界按它放宽。
 *
 * 从 190 加到 260，是为了在崖顶之外**腾出放远景的地方**。190 那一版崖顶
 * 一到就是虚空，读起来是「世界到此为止」；而从谷里往外看，崖背后本该还有
 * 更远的山。多出来的 70 px 全部给了两层山脊与雾。
 */
export const RIM_DEPTH = 260

/** 崖顶受光的那条带子有多宽。俯视角下顶面比壁面亮，这一条是体积的主要线索 */
const CAP_W = 22

/**
 * 崖顶与壁面故意用**两个基色**而不是同一个色的明暗两档。
 * 同色两档在 0.5 的 contrast 下差得不够，崖顶与壁面糊成一块，
 * 整条带子读作一片均匀的灰。
 */
const ROCK = 0x7a7364
const ROCK_FACE = 0x554f45

/**
 * 远景三色。**越远越浅、越远越偏蓝** —— 这是空气透视：远处的东西被中间那层
 * 空气洗掉饱和度、往天空色靠。不做这一步的话两层山脊只是两块深浅不同的灰，
 * 读不出「一层比一层远」。
 */
const RIDGE_NEAR = 0x3c4658
const RIDGE_FAR = 0x76829a
const HAZE = 0x9fadbf
/** 图外的虚空。不是纯黑 —— 纯黑读作「渲染坏了」，带点蓝灰才读作「远处」 */
const VOID = 0x2f3338
const MIST = 0x9aa6ad

/** 沿边坐标：t 沿着边走，o 朝图外 */
export interface RimPt { t: number; o: number }

/** 谷壁带子里的一块碎石 */
export interface RimRock extends RimPt { r: number }

/**
 * 崖脊的外轮廓，沿边参数化。
 *
 * o 恒为正 —— **一个负数都不能有**：那等于把石头画到能走的地上，
 * 玩家会看到自己半个身子插在崖里。o 也不超过 RIM_DEPTH，超出去就顶穿
 * 摄像机边界，露出的是 Phaser 的黑底。
 *
 * 起伏是三段不同频率的正弦叠一层抖动。纯抖动出来的是毛边（每一折都是
 * 一个像素级的锯齿，远看还是一条直线），正弦提供的是「这一段整体凸出来」
 * 的大尺度起伏，那个才读得出是山脊。
 */
export function rimProfile(len: number, rng: () => number): RimPt[] {
  // 非有限长度会让 step=NaN、循环不跑，最后 push(len) 把 NaN 塞进轮廓。
  const safeLen = Number.isFinite(len) && len > 0 ? len : 0
  const step = Math.max(18, safeLen / 78)
  const pts: RimPt[] = []
  const push = (t: number): void => {
    const wave = 0.42 * Math.sin(t * 0.0072 + 0.9)
      + 0.24 * Math.sin(t * 0.019 - 2.1)
      + 0.13 * Math.sin(t * 0.047 + 1.4)
    const ridge = Math.max(0, Math.min(1, 0.5 + wave * 0.6 + (rng() - 0.5) * 0.34))
    pts.push({ t, o: RIM_DEPTH * (0.34 + 0.32 * ridge) })
  }
  for (let t = 0; t < safeLen - 1e-9; t += step) push(t)
  push(safeLen)
  return pts
}

/**
 * 一层远山的轮廓，沿边参数化。`lo`/`hi` 是这一层占的 o 区间。
 *
 * 与崖脊用同一套「正弦叠抖动」，但**频率更低、抖动更小**：远处的山在视觉上
 * 起伏更缓，把崖脊那套参数照搬过去，两层会长得一模一样，读作重影而不是纵深。
 */
export function rimRidge(
  len: number, rng: () => number, lo: number, hi: number, seedPhase: number,
): RimPt[] {
  // 与 rimProfile 同源：非有限长度/相位会把 NaN 塞进 t/o。
  const safeLen = Number.isFinite(len) && len > 0 ? len : 0
  const phase = Number.isFinite(seedPhase) ? seedPhase : 0
  const step = Math.max(26, safeLen / 46)
  const pts: RimPt[] = []
  const push = (t: number): void => {
    const wave = 0.5 * Math.sin(t * 0.0031 + phase)
      + 0.28 * Math.sin(t * 0.0089 + phase * 2.3)
      + 0.14 * Math.sin(t * 0.021 - phase)
    const k = Math.max(0, Math.min(1, 0.5 + wave * 0.72 + (rng() - 0.5) * 0.12))
    pts.push({ t, o: RIM_DEPTH * (lo + (hi - lo) * k) })
  }
  for (let t = 0; t < safeLen - 1e-9; t += step) push(t)
  push(safeLen)
  return pts
}

/**
 * 堆在崖根的碎石。整块都在图外（`o - r >= 0`）——只要探进来一点，
 * 那块石头就落在玩家能站的地方，读作「站在石头里」。
 */
export function rimRocks(len: number, rng: () => number): RimRock[] {
  // 非有限长度会让 n 变 NaN（Array.from 长度 NaN → 空数组）或 Infinity（RangeError）。
  // 按 0 退化成带宽为零的一组石头，几何仍是有限值。
  const safeLen = Number.isFinite(len) && len > 0 ? len : 0
  const n = Math.max(4, Math.round(safeLen / 54))
  const gap = safeLen / n
  return Array.from({ length: n }, (_, i) => {
    const r = 12 + rng() * 22
    return {
      t: (i + 0.5 + (rng() - 0.5) * 0.9) * gap,
      // 指数把分布压向崖根。均匀撒的话石头浮在壁面中段，墙根反而是一条
      // 干净的直线 —— 那条线正是「这是编辑器里拉的矩形」的来源。
      // 上界只到带宽的四成：再往外就成了「一整面墙都是圆石」，
      // 读作一堆蛋而不是一面崖
      o: r + rng() ** 2.4 * Math.max(0, RIM_DEPTH * 0.28 - r),
      r,
    }
  })
}

/**
 * 摄像机边界（**投影空间**，纵向已压过 Y_SCALE）。
 *
 * 原来是 `(0, 0, map.width, map.height * Y_SCALE)`，正好卡在图边上，
 * 于是画在图外的谷壁一帧都看不见。放宽 RIM_DEPTH 之后，走到边上时摄像机
 * 顶到新边界，角色偏离屏幕中心，让出来的那一侧就是谷壁。
 */
export function rimCameraBounds(
  map: { width: number; height: number },
): { x: number; y: number; w: number; h: number } {
  return {
    x: -RIM_DEPTH,
    y: -RIM_DEPTH * Y_SCALE,
    w: map.width + RIM_DEPTH * 2,
    h: (map.height + RIM_DEPTH * 2) * Y_SCALE,
  }
}

/** 与 Backdrop.ts / ground.ts 同一套确定式伪随机 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** 一条边的局部坐标系：原点、沿边方向、朝图外的法线 */
interface Side {
  ox: number; oy: number
  ax: number; ay: number
  nx: number; ny: number
  len: number
  seed: number
}

function sidesOf(map: MapDef): Side[] {
  const D = RIM_DEPTH
  const hLen = map.width + D * 2
  const vLen = map.height + D * 2
  // 四条带子各往两头多铺 RIM_DEPTH，于是四个角由相邻两条重叠盖住，
  // 不用为角单独写一套几何
  return [
    { ox: -D, oy: 0, ax: 1, ay: 0, nx: 0, ny: -1, len: hLen, seed: 0x1a2b3c },
    { ox: -D, oy: map.height, ax: 1, ay: 0, nx: 0, ny: 1, len: hLen, seed: 0x2b3c4d },
    { ox: 0, oy: -D, ax: 0, ay: 1, nx: -1, ny: 0, len: vLen, seed: 0x3c4d5e },
    { ox: map.width, oy: -D, ax: 0, ay: 1, nx: 1, ny: 0, len: vLen, seed: 0x4d5e6f },
  ]
}

/** 沿边坐标 → 屏幕坐标 */
function at(s: Side, t: number, o: number): { x: number; y: number } {
  const x = s.ox + s.ax * t + s.nx * o
  const y = s.oy + s.ay * t + s.ny * o
  return { x, y: screenY(y) }
}

function drawSide(g: Phaser.GameObjects.Graphics, s: Side): void {
  const rng = makeRng(s.seed)
  const prof = rimProfile(s.len, rng)
  const rocks = rimRocks(s.len, makeRng(s.seed ^ 0x5a5a5a))

  // 壁面朝向谷内（-n），崖顶朝上。俯视角下这两个面的明暗差就是「有多高」：
  // 北边的壁面背光所以暗，南边的迎光所以亮，四条边因此不会长得一样
  const face = litColor(ROCK_FACE, -s.nx, -s.ny, 0.5)
  const cap = litColor(ROCK, 0, 0, 0.5)

  // 1. 整条带子先垫一层虚空色，再从外往里铺三层雾。**由外向内递减**：
  // 最外面几乎全是雾（那是天与地接上的地方），越靠崖顶雾越薄
  g.fillStyle(VOID, 1)
  g.fillPoints([
    at(s, 0, 0), at(s, s.len, 0),
    at(s, s.len, RIM_DEPTH), at(s, 0, RIM_DEPTH),
  ] as never[], true)
  for (let i = 0; i < 4; i++) {
    const a = RIM_DEPTH * (0.6 + i * 0.1)
    g.fillStyle(HAZE, 0.16)
    g.fillPoints([
      at(s, 0, a), at(s, s.len, a),
      at(s, s.len, RIM_DEPTH), at(s, 0, RIM_DEPTH),
    ] as never[], true)
  }

  // 2. 两层远山。**先远后近**，远的那层露在近的上方一截才有纵深。
  //    每层画完再压一层雾：夹在两层山之间的空气是纵深的全部来源
  const ridges: [number, number, number, number][] = [
    [0.76, 0.99, 1.7, RIDGE_FAR],
    [0.56, 0.80, 0.4, RIDGE_NEAR],
  ]
  for (const [lo, hi, phase, color] of ridges) {
    const prof = rimRidge(s.len, makeRng(s.seed ^ Math.round(phase * 1000)), lo, hi, phase)
    g.fillStyle(color, 1)
    g.fillPoints([
      at(s, 0, 0), ...prof.map((p) => at(s, p.t, p.o)), at(s, s.len, 0),
    ] as never[], true)
    g.fillStyle(HAZE, 0.14)
    g.fillPoints([
      at(s, 0, 0), ...prof.map((p) => at(s, p.t, p.o)), at(s, s.len, 0),
    ] as never[], true)
  }

  // 3. 崖顶：整块轮廓填受光色
  const capPoly = [at(s, 0, 0), ...prof.map((p) => at(s, p.t, p.o)), at(s, s.len, 0)]
  g.fillStyle(cap, 1)
  g.fillPoints(capPoly as never[], true)

  // 4. 壁面：同一条轮廓往内缩 CAP_W 再填一次暗色。剩在外面的那圈就是崖顶，
  //    宽度处处相等、跟着起伏走 —— 比另画一条平行线省事，也不会在凹角打结
  const facePoly = [
    at(s, 0, 0),
    ...prof.map((p) => at(s, p.t, Math.max(0, p.o - CAP_W))),
    at(s, s.len, 0),
  ]
  g.fillStyle(face, 1)
  g.fillPoints(facePoly as never[], true)

  // 5. 壁根压暗。四档递减的黑，越贴地越暗 —— 俯视角下「越往下越暗」
  //    是读出「这面墙有高度」的唯一线索，缺了它整条带子是一块均匀的灰
  for (let i = 0; i < 4; i++) {
    g.fillStyle(0x000000, 0.26 - i * 0.06)
    g.fillPoints([
      at(s, 0, i * 13), at(s, s.len, i * 13),
      at(s, s.len, (i + 1) * 13), at(s, 0, (i + 1) * 13),
    ] as never[], true)
  }

  // 6. 岩层的竖纹。沿边每隔一段从壁根往崖顶拉一道暗楔 ——
  //    没有纹路的壁面读作一块涂了灰的板子
  // **高度不能超过崖脊的最低处**（0.34×RIM_DEPTH）。第一版用的是加深带宽
  // 之前的比例，加到 260 之后竖纹一直画到 0.83×D，整片横跨到远山上去，
  // 山脊上于是盖着一排横条 —— 截图里一眼就看得出
  for (let t = 0; t < s.len; t += 14 + rng() * 26) {
    const h = RIM_DEPTH * (0.10 + rng() * 0.22)
    const w = 4 + rng() * 11
    const dark = rng() < 0.68
    g.fillStyle(dark ? 0x000000 : 0xffffff, dark ? 0.1 + rng() * 0.16 : 0.05 + rng() * 0.06)
    g.fillPoints([
      at(s, t, 3), at(s, t + w, 3),
      at(s, t + w * 0.35, h), at(s, t - w * 0.35, h),
    ] as never[], true)
  }

  // 7. 崖根的碎石。三层叠一个受光的球，与 Sprites 的荒石同一套画法。
  //    高光偏移走 SUN_X/SUN_Y 的**屏幕方向**，不能按沿边坐标偏 ——
  //    按沿边偏的话四条边的高光各朝一边，正是 light.ts 要治的那个毛病
  for (const r of rocks) {
    const c = at(s, r.t, r.o)
    const w = r.r * 1.86
    const h = w * Y_SCALE + r.r * 0.26
    g.fillStyle(0x000000, 0.22)
    g.fillEllipse(c.x - SUN_X * r.r * 0.3, c.y - SUN_Y * r.r * 0.2, w * 0.95, h * 0.8)
    g.fillStyle(shade(face, 0.78), 1)
    g.fillEllipse(c.x, c.y, w, h)
    g.fillStyle(face, 1)
    g.fillEllipse(c.x + SUN_X * r.r * 0.1, c.y + SUN_Y * r.r * 0.12, w * 0.92, h * 0.9)
    g.fillStyle(cap, 0.8)
    g.fillEllipse(
      c.x + SUN_X * r.r * 0.38, c.y + SUN_Y * r.r * 0.34,
      w * 0.48, h * 0.4,
    )
  }

  // 8. 墙根线：崖与地面接缝处的一道暗边。没有这一条，石头像是浮在草上
  g.fillStyle(shade(face, 0.4), 0.9)
  g.fillPoints([
    at(s, 0, 0), at(s, s.len, 0), at(s, s.len, 5), at(s, 0, 5),
  ] as never[], true)

  // 9. 谷内的投影：崖挡住的那一条地面要暗下去。分五档递减而不是一条实边——
  //    硬边的影子读作「地上画了一条黑线」
  for (let i = 0; i < 5; i++) {
    const a = -i * 7
    const b = -(i + 1) * 7
    g.fillStyle(0x000000, 0.2 - i * 0.037)
    g.fillPoints([
      at(s, 0, a), at(s, s.len, a), at(s, s.len, b), at(s, 0, b),
    ] as never[], true)
  }

  // 10. 崖顶外沿再压一线雾，把崖与远山之间那条硬边化开。
  //     没有它，崖顶与山脊之间是一刀切的两块色
  g.fillStyle(MIST, 0.1)
  g.fillPoints([
    at(s, 0, RIM_DEPTH * 0.56), at(s, s.len, RIM_DEPTH * 0.56),
    at(s, s.len, RIM_DEPTH * 0.72), at(s, 0, RIM_DEPTH * 0.72),
  ] as never[], true)
}

/** 谷壁贴图每块的边长上限。2048 是几乎所有 WebGL 实现都保得住的那一档，见 tiles.ts */
export const RIM_BAKE_TILE = 2048

/**
 * 谷壁要烤的贴图块（投影空间）：只覆盖**四条边带**，每块边长不超过 RIM_BAKE_TILE。
 *
 * 原来是一整张覆盖 rimCameraBounds 的贴图。地图扩到 9600 之后它是 10120 × 6072，
 * 超过手机 GPU 的 MAX_TEXTURE_SIZE（常见 4096），建帧缓冲直接抛错，
 * GameScene.create 中途崩掉——手机上进游戏就黑屏。而且那张图中间全是空的，
 * 白占 245 MB 显存。
 *
 * 边带往图内多留 INNER 像素，装下第 9 步的谷内投影（最深 35 世界像素）。
 * 上下两条带横贯全宽、左右两条夹在中间，块与块不重叠，叠半透明时不会画两遍。
 */
export function rimBakeTiles(map: { width: number; height: number }): BakeTile[] {
  const INNER = 48
  const b = rimCameraBounds(map)
  const H = map.height * Y_SCALE
  const band = -b.y + INNER
  const side = -b.x + INNER
  const strips: BakeTile[] = [
    { x: b.x, y: b.y, w: b.w, h: band },
    { x: b.x, y: H - INNER, w: b.w, h: band },
    { x: b.x, y: INNER, w: side, h: H - INNER * 2 },
    { x: map.width - INNER, y: INNER, w: side, h: H - INNER * 2 },
  ]
  return strips.flatMap((s) => tileGrid(s.w, s.h, RIM_BAKE_TILE)
    .map((t) => ({ x: s.x + t.x, y: s.y + t.y, w: t.w, h: t.h })))
}

/**
 * 把谷壁烤成贴图（按 rimBakeTiles 分块）。**深度必须高于地面那张大贴图**（-100000），
 * 第 9 步的谷内投影要压在草地上；同时低于一切有高度的东西。
 */
export function drawRim(scene: Phaser.Scene, map: MapDef): Phaser.GameObjects.RenderTexture[] {
  const g = scene.add.graphics()
  for (const s of sidesOf(map)) drawSide(g, s)
  const rts = rimBakeTiles(map).map((t) => {
    const rt = scene.add
      .renderTexture(t.x, t.y, t.w, t.h)
      .setOrigin(0, 0)
      .setDepth(-99999)
    // 贴图的原点在 (t.x, t.y)，而 graphics 用的是世界坐标（含负数），
    // 所以画进去时要把整体平移回来
    rt.draw(g, -t.x, -t.y)
    return rt
  })
  g.destroy()
  return rts
}
