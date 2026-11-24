import Phaser from 'phaser'
import { screenY, Y_SCALE } from './project'

/**
 * 软化的接触阴影。
 *
 * 为什么需要：在这之前每个物件脚下都是**一个硬边、等浓度**的椭圆或矩形。
 * 真实的接触阴影不是这样——接触点最黑，往外迅速变淡，边缘是化开的。
 * 硬边等浓度的影子读起来是「物件浮在自己的一块黑底上」，尤其是竹丛那种
 * 影子比本体还大一圈的，直接读作一摊黑水。
 *
 * 做法是叠若干层同心椭圆：最外层最大最淡，往里逐层收小。**每层用同一个
 * alpha**，靠 alpha 混合自己累出中心浓、边缘淡的梯度——这样只要一个参数
 * 就能控制总浓度，不用手调每一层。
 *
 * 每层的 alpha 由目标总浓度反解：n 层各 a 的叠加结果是 1-(1-a)^n，
 * 所以 a = 1-(1-T)^(1/n)。**不能简单地取 T/n**：那样 n=5、T=0.5 时
 * 实际叠出来是 0.41，越多层差得越远。
 */

export interface ShadowRing {
  rx: number
  ry: number
  alpha: number
}

/** 最内层收到最外层的几成。0.42 是「梯度看得出、又不至于中心只剩一个小点」 */
const INNER_SCALE = 0.42

/**
 * 阴影的层次表。rx / ry 是**最外层**的半径，alpha 是叠完之后中心该有的浓度。
 *
 * layers = 1 时退化成一个等浓度椭圆（就是原来的画法），这条路径要保留：
 * 极小的物件（地被物那一级）叠五层是浪费。
 */
/**
 * 默认层数。**6 而不是 4**：4 层在 3× 缩放下看得出四级同心台阶，
 * 读起来像个靶子。层数只影响静态层（烤进贴图，运行时零开销），
 * 所以往上给不心疼；角色那一路各自传更小的值。
 */
const DEFAULT_LAYERS = 6
/** 上限：静态层烤进贴图不心疼开销，但也不能让坏配置分配出天文数字的环 */
const MAX_LAYERS = 32

/**
 * layers 来自配置 / 脚本，可能是 NaN、Infinity 或天文数字。
 * NaN 会让 Array.from({length: NaN}) 给空数组（阴影静默全消失），
 * Infinity / 超大有限数会直接抛 RangeError。两种都退回默认层数。
 */
function clampLayers(layers: number): number {
  if (!Number.isFinite(layers)) return DEFAULT_LAYERS
  return Math.min(MAX_LAYERS, Math.max(1, Math.round(layers)))
}

export function shadowRings(
  rx: number, ry: number, alpha: number, layers = DEFAULT_LAYERS,
): ShadowRing[] {
  const n = clampLayers(layers)
  const t = Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 0
  // 反解每层的 alpha，使 n 层叠加后正好是 t
  const a = n === 1 ? t : 1 - Math.pow(1 - t, 1 / n)
  return Array.from({ length: n }, (_, i) => {
    // i=0 是最外层（最大），往里收
    const k = n === 1 ? 0 : i / (n - 1)
    const s = 1 - k * (1 - INNER_SCALE)
    return { rx: rx * s, ry: ry * s, alpha: a }
  })
}

/**
 * n 层各 a 的 alpha 混合叠加结果。shadowRings 的反函数，单测用来验证
 * 「叠出来真的是目标浓度」，也留给调用方自查。
 */
export function compositeAlpha(a: number, layers: number): number {
  return 1 - Math.pow(1 - a, Math.max(1, Math.round(layers)))
}

/**
 * 画一片软阴影。(cx, sy) 是接触点的**屏幕**坐标。
 *
 * rx 是世界半径，ry 默认由 rx 压 Y_SCALE 得到——阴影躺在地面上，
 * 世界里的圆在屏幕上是椭圆，这条规矩和 project.ts 的 fillWorldCircle 一致。
 */
export function softShadow(
  g: Phaser.GameObjects.Graphics, cx: number, sy: number,
  rx: number, alpha = 0.3, layers = DEFAULT_LAYERS, ry = rx * Y_SCALE,
): void {
  for (const r of shadowRings(rx, ry, alpha, layers)) {
    g.fillStyle(0x000000, r.alpha)
    g.fillEllipse(cx, sy, r.rx * 2, r.ry * 2)
  }
}

/**
 * 矩形足迹的软阴影。断墙、村舍这类方底座用它。
 *
 * 收缩是**按边等量内缩**而不是按比例缩：长条形的院墙按比例缩会让短边先缩没，
 * 影子变成中间一条细线。内缩量取短边的一个比例。
 */
export interface ShadowRectRing {
  x: number
  y: number
  w: number
  h: number
  alpha: number
}

/**
 * 矩形阴影的层次表 —— 和 shadowRings 是同一套思路，只是形状从椭圆换成矩形：
 * 先按短边等量内缩算出每一层的矩形，再用每层同一个 alpha 靠叠加长出梯度。
 *
 * 抽成纯函数是为了让「画出来是什么」和「应该画什么」能分开验证：
 * 审计、图例、单测可以直接查这张表，不必造一个假的 Phaser Graphics。
 */
export function softShadowRectRings(
  x: number, y: number, w: number, h: number,
  alpha = 0.3, layers = DEFAULT_LAYERS,
): ShadowRectRing[] {
  // 和 shadowRings 共用同一套层数守门：NaN 会退回默认层（否则一次都不画），
  // Infinity 退回默认层、天文数字夹到 MAX_LAYERS（否则 for 循环永不结束）。
  const n = clampLayers(layers)
  // 浓度和几何都来自配置 / 存档，可能是 NaN、Infinity 或负数：
  // NaN alpha 会让 fillStyle 收到 NaN（影子静默消失），NaN 宽高/坐标会让 fillRect
  // 画到 NaN 上。统一先收成有限数：非有限浓度当 0（不画），非有限尺寸当 0，
  // 负尺寸当 0，最后用 Math.max(1, …) 保证至少画出一个像素的矩形。
  const t = Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 0
  const a = n === 1 ? t : 1 - Math.pow(1 - t, 1 / n)
  const fw = Math.max(0, safeCoord(w))
  const fh = Math.max(0, safeCoord(h))
  const cx = safeCoord(x)
  const cy = safeCoord(y)
  const inset = (Math.min(fw, fh) * (1 - INNER_SCALE)) / 2
  return Array.from({ length: n }, (_, i) => {
    const k = n === 1 ? 0 : i / (n - 1)
    const d = inset * k
    return {
      x: cx + d, y: cy + d,
      w: Math.max(1, fw - d * 2), h: Math.max(1, fh - d * 2),
      alpha: a,
    }
  })
}

export function softShadowRect(
  g: Phaser.GameObjects.Graphics,
  x: number, y: number, w: number, h: number,
  alpha = 0.3, layers = DEFAULT_LAYERS,
): void {
  for (const r of softShadowRectRings(x, y, w, h, alpha, layers)) {
    g.fillStyle(0x000000, r.alpha)
    g.fillRect(r.x, r.y, r.w, r.h)
  }
}

/**
 * 世界坐标系下的矩形足迹阴影。房基 / 断墙的布局数据是世界坐标，投影换算必须走
 * project.ts 的 screenY / Y_SCALE —— 自己写一遍乘法迟早和地面、物件错位。
 * 投影与阴影两级都守门：坏世界坐标先被 screenY 收成 0，坏尺寸再被 softShadowRect 收住。
 */
export function softShadowWorldRect(
  g: Phaser.GameObjects.Graphics,
  x: number, worldY: number, w: number, worldH: number,
  alpha = 0.3, layers = DEFAULT_LAYERS,
): void {
  softShadowRect(g, x, screenY(worldY), w, worldH * Y_SCALE, alpha, layers)
}

/**
 * 把外部数值收进有限、且彼此相加也不会溢出的范围。
 * 只判 Number.isFinite 不够：1e308 和 Number.MAX_VALUE 都是有限数，
 * 但「坐标 + 内缩量」会加出 Infinity，照样把影子画丢。
 */
function safeCoord(v: number): number {
  if (!Number.isFinite(v)) return 0
  return Math.min(Number.MAX_SAFE_INTEGER, Math.max(-Number.MAX_SAFE_INTEGER, v))
}

/** 层次表体检：层数和每层的坐标 / 尺寸 / alpha 都必须合法 */
export function shadowRectProblems(
  rings: readonly ShadowRectRing[],
  options: { alpha?: number; layers?: number } = {},
): string[] {
  if (!Array.isArray(rings)) return ['层次表不是数组']
  const problems: string[] = []
  const want = clampLayers(options.layers ?? DEFAULT_LAYERS)
  if (rings.length !== want) problems.push(`层数 ${rings.length} 应为 ${want}`)
  rings.forEach((r, i) => {
    if (!r || !Number.isFinite(r.x) || !Number.isFinite(r.y)) {
      problems.push(`第${i}层坐标 NaN`)
    }
    if (!r || !Number.isFinite(r.w) || !Number.isFinite(r.h) || r.w <= 0 || r.h <= 0) {
      problems.push(`第${i}层尺寸非法`)
    }
    if (!r || !Number.isFinite(r.alpha) || r.alpha < 0 || r.alpha > 1) {
      problems.push(`第${i}层 alpha 非法`)
    }
  })
  return problems
}

export interface ShadowAudit {
  cases: number
  failures: string[]
}

/**
 * 全域输入扫描：坐标 / 尺寸 / 浓度 / 层数各取正常与坏值，笛卡尔积逐组算层次表并体检。
 * 任何一组画出 NaN 坐标、非正尺寸或非法 alpha 都会被记进 failures。
 * 纯计算、不碰 Graphics；报告确定可复现，适合 falsifier 与上线前审计。
 */
export function auditSoftShadows(): ShadowAudit {
  // 大有限值必须进扫描集：它们能骗过 Number.isFinite，却在相加时溢出成 Infinity
  const xs = [0, 10, -5, NaN, Number.MAX_VALUE]
  const ys = [0, 200, NaN, -Number.MAX_VALUE]
  const ws = [0, 1, 40, 200, -10, NaN, 1e308]
  const hs = [0, 20, 120, NaN, 1e308]
  const alphas = [0, 0.3, 1, -1, 2, NaN, Infinity]
  const layersList = [1, 2, 6, 32, -3, NaN, Infinity, Number.MAX_SAFE_INTEGER]
  let cases = 0
  const failures: string[] = []
  for (const x of xs) for (const y of ys) for (const w of ws) for (const h of hs) {
    for (const alpha of alphas) for (const layers of layersList) {
      cases++
      const problems = shadowRectProblems(
        softShadowRectRings(x, y, w, h, alpha, layers), { alpha, layers },
      )
      if (problems.length) {
        failures.push(`(${x},${y},${w},${h},${alpha},${layers}): ${problems.join(';')}`)
      }
    }
  }
  return { cases, failures }
}
