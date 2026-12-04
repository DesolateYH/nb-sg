/**
 * 两点之差的欧氏长度是否严格超过 r，即 `Math.hypot(dx, dy) > r`。
 *
 * 欧氏长度不小于任一分量的绝对值，所以某一轴已超过 r 时整体必然超过 r，
 * 直接判定、省掉这次开方；两轴都在 r 之内时才开方，斜向超出不会被放宽。
 * 任一分量为 NaN 时退回直接比较：hypot(NaN, 大数) 是 NaN，不能按轴向判超。
 */
export function distExceeds(dx: number, dy: number, r: number): boolean {
  if (Number.isNaN(dx) || Number.isNaN(dy)) return Math.hypot(dx, dy) > r
  return Math.abs(dx) > r || Math.abs(dy) > r || Math.hypot(dx, dy) > r
}
