/**
 * 提示文案按字数截断。**纯函数**，不碰 DOM / Phaser。
 *
 * demo 自创：超长时保留前 max-1 个字符并接一个「…」，总长不超过 max；
 * 按码点（Array.from）计数，emoji 等代理对不会被劈成半个。官方无此规则。
 *
 * 接线点（将来）：任务栏、小地图标签、触屏按钮等字数受限的提示可改调 clipTip；
 * 本轮未接线，现有画法不变。
 */

const ELLIPSIS = '…'

/** 非字符串，或上限非有限 / 小于 1，返回空串。 */
export function clipTip(text: string, max: number): string {
  if (typeof text !== 'string') return ''
  if (!Number.isFinite(max) || max < 1) return ''
  const chars = Array.from(text)
  if (chars.length <= max) return text
  return chars.slice(0, max - 1).join('') + ELLIPSIS
}
