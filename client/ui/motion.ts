/**
 * 界面动效的纯数据基元：缓动曲线、过渡进度、补间值。
 *
 * 测试环境是 node（非 jsdom），所以动效逻辑一律抽成不碰 DOM / Phaser 的纯函数再断言；
 * 「画法」由调用方据此写 CSS / Graphics。这里的曲线与时长参数全是 demo 自创，
 * 官方《QQ三国》资料站没有动效曲线的数值。
 */

/** 夹到 [0,1]。非有限数值退化到 0（不让 NaN 进入后续运算）。 */
export function clamp01(x: number): number {
  if (!Number.isFinite(x)) return 0
  if (x <= 0) return 0
  if (x >= 1) return 1
  return x
}

/** 缓出三次方：起步快、收尾慢。t 先夹到 [0,1]。 */
export function easeOutCubic(t: number): number {
  const k = clamp01(t)
  return 1 - (1 - k) ** 3
}

/** 缓入缓出二次方：两端慢、中段快，关于 0.5 对称。 */
export function easeInOutQuad(t: number): number {
  const k = clamp01(t)
  return k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2
}

/**
 * 线性插值。t 先夹到 [0,1]；反向插值（from > to）同样成立。
 * 任一入参非有限时退化到有限起点，起点也非有限时给 0 —— 绝不产出 NaN。
 */
export function lerp(from: number, to: number, t: number): number {
  if (!Number.isFinite(from) || !Number.isFinite(to) || !Number.isFinite(t)) {
    return Number.isFinite(from) ? from : 0
  }
  return from + (to - from) * clamp01(t)
}

export type Ease = (t: number) => number

/**
 * 按「已耗时 / 总时长」推进补间。
 *
 * - 时长非正或非有限：直接落在终点（不做除法，不产生 Infinity/NaN）。
 * - 耗时负数：夹到起点；耗时超出时长：夹到终点。
 * - 端点非有限：退化到 0，避免把坏读数绘进画面。
 * - ease 返回非有限值由 lerp 兜住，不传播。
 */
export function tweenValue(
  from: number,
  to: number,
  elapsedMs: number,
  durationMs: number,
  ease: Ease = easeOutCubic,
): number {
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0
  if (from === to) return from
  if (!Number.isFinite(elapsedMs) || !Number.isFinite(durationMs) || durationMs <= 0) return to
  return lerp(from, to, ease(clamp01(elapsedMs / durationMs)))
}
