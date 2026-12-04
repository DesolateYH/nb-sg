/**
 * 冷却与读条剩余秒数的统一文案。**纯函数**，不碰 DOM / Phaser。
 *
 * demo 自创：剩余不足十秒写一位小数，十秒及以上写整数秒；两种都**向上取整**——
 * 数字只会比真实剩余时间多，不会在还没好的时候就显示成 0.0s。
 * 官方没有这套写法。
 *
 * 接线点（将来）：attackKeyLabel（hudLayout.ts）、castRemainText（hudLayout.ts）、
 * statusInfo / buffTimers 里的剩余秒数可改调它；本轮未接线，现有画法不变。
 */

/** 浮点误差容限：0.7 * 10 会得到 7.000000000000001，直接 ceil 会多进一格。 */
const EPS = 1e-9

export function cooldownCopy(remain: number): string {
  if (!Number.isFinite(remain) || remain <= 0) return ''
  const tenths = Math.ceil(remain * 10 - EPS)
  if (tenths < 100) return `${(Math.max(1, tenths) / 10).toFixed(1)}s`
  // 超过安全整数的有限秒数给「上限+」文案，避免 Number 字符串化成 1e+21
  if (remain > Number.MAX_SAFE_INTEGER) return `${Number.MAX_SAFE_INTEGER}s+`
  return `${Math.ceil(remain - EPS)}s`
}
