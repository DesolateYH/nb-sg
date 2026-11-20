/**
 * 触屏按钮标签的窄屏缩写。**纯函数**，不碰 DOM / Phaser。
 *
 * 为什么要：手机横屏或安全区吃掉一截后，技能圈 / 药 / 拾那些按钮很小，
 * 长标签（「金创药」「回城符」）画上去会溢出圈外或压到旁边的按钮。按最大
 * 字数截断并加省略号，让窄屏下每颗按钮仍读得出头一个字是什么。
 *
 * ⚠ demo 自创：官方没有触屏按钮缩写规则。
 */
export function touchLabelAbbrev(label: string, max: number): string {
  if (typeof label !== 'string' || label.length === 0) return ''
  // 按码点切（Array.from），不把 emoji 的代理对切一半
  const chars = Array.from(label)
  const limit = Number.isFinite(max) ? Math.floor(max) : chars.length
  if (limit >= chars.length) return label
  if (limit <= 0) return ''
  if (limit === 1) return chars[0]
  return `${chars.slice(0, limit - 1).join('')}…`
}
