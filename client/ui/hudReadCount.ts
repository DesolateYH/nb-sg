/**
 * HUD 大数值的缩写读法。**纯函数**，不碰 DOM / Phaser。
 *
 * demo 自创：满万写「万」、满亿写「亿」，只留一位小数且**向下截断**——
 * 屏上读到 1.2万 时真实值不会比它多，也不会因四舍五入显示成 10.0万。
 * 官方没有这套缩写规则。
 *
 * 接线点（将来）：五铢、经验、悬赏积分等 HUD 读数改用它；本轮未接线，
 * 现有 Hud 画法不变。
 */

const WAN = 10_000
const YI = 100_000_000

/**
 * 把 n 按 size 换算成一位小数的单位读数，向下截断。
 * 用 BigInt 做精确整数运算：n*10 在 1e308 量级会溢出成 Infinity，直接用 Number 会印出 Infinity.NaN。
 */
function unitText(n: number, size: number, suffix: string): string {
  const tenths = (BigInt(Math.floor(n)) * 10n) / BigInt(size)
  const whole = tenths / 10n
  const frac = tenths % 10n
  return frac === 0n ? `${whole}${suffix}` : `${whole}.${frac}${suffix}`
}

/** 非有限或负数返回空串；不足一万向下取整后照实写。 */
export function compactCount(n: number): string {
  if (!Number.isFinite(n) || n < 0) return ''
  if (n < WAN) return String(Math.floor(n))
  if (n < YI) return unitText(n, WAN, '万')
  return unitText(n, YI, '亿')
}
