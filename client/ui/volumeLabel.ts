/**
 * 设置页音量读数（纯函数，node 可测）。
 *
 * 0 显示「静音」，和设置页说明「音量拉到 0 就完全静音」对得上；
 * 其余四舍五入到整数百分比；非有限数给占位「—」，不让 NaN% 出现在页面上。
 */
export function volumeLabel(volume: unknown): string {
  if (typeof volume !== 'number' || !Number.isFinite(volume)) return '—'
  if (volume <= 0) return '静音'
  // 有限超大音量（如 1e308）乘 100 会溢出成 Infinity，先钳到 1
  return `${Math.round(Math.min(volume, 1) * 100)}%`
}
