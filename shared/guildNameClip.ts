/**
 * 帮会名展示截断（纯派生，给 HUD 和花名册用）。
 *
 * 帮会名是玩家自取的文本：先走 sanitizeChat 去掉控制符与双向符，再按码点截到
 * GUILD_NAME_SHOW_MAX，超出时末尾换成省略号，不切断 emoji 代理对。
 * 非字符串或净化后为空，统一显示「未名帮会」。不进协议、不进存档。
 * ⚠ 展示上限与占位文案是 demo 自创。
 */
import { sanitizeChat } from './protocol'

/** 展示时最多几个码点（含省略号）。⚠ demo 自创 */
export const GUILD_NAME_SHOW_MAX = 8

const FALLBACK = '未名帮会'

export function guildNameForDisplay(name: unknown): string {
  if (typeof name !== 'string') return FALLBACK
  const clean = sanitizeChat(name)
  if (clean.length === 0) return FALLBACK
  const chars = Array.from(clean)
  if (chars.length <= GUILD_NAME_SHOW_MAX) return clean
  return chars.slice(0, GUILD_NAME_SHOW_MAX - 1).join('') + '…'
}
