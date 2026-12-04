/**
 * 快捷键提示的拼装。**纯函数**，不碰 DOM / Phaser。
 *
 * 写法沿用 attackKeyLabel 的 `[右键] 普攻`：键位放进方括号，动作紧跟其后。
 * 同一动作有多个键（如 1 与 2）时合在一个方括号里，用 ` / ` 分隔。
 * demo 自创：官方没有这套排版规则。
 *
 * 接线点（将来）：技能栏、菜单提示、触屏按钮标签等需要「键 + 动作」的地方
 * 改调 shortcutTip；本轮未接线，现有 Hud / keyHints 画法不变。
 */

/** 把可用的键位去空白、去重、过滤掉非字符串后用 ` / ` 连起来。 */
export function joinKeyHints(keys: readonly string[]): string {
  if (!Array.isArray(keys)) return ''
  const seen = new Set<string>()
  for (const k of keys) {
    if (typeof k !== 'string') continue
    const t = k.trim()
    if (t !== '') seen.add(t)
  }
  return [...seen].join(' / ')
}

/**
 * 「[键] 动作」。没有可用键时只返回动作，不印空方括号；
 * 动作为空白时整条返回空串。
 */
export function shortcutTip(keys: readonly string[], action: string): string {
  if (typeof action !== 'string') return ''
  const act = action.trim()
  if (act === '') return ''
  const keyText = joinKeyHints(keys)
  return keyText === '' ? act : `[${keyText}] ${act}`
}
