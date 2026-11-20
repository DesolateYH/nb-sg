import type { Terrain } from '../../shared/map'
import { rareEliteNotice } from '../../shared/rareEliteNotice'
import { worldStatusExLine } from './worldStatusEx'

/**
 * 世界状态行 + 此刻稀有精英公告。
 *
 * worldStatusExLine 报时辰/天气/地带/世界事件，但没说「本周追哪只稀有精英」。
 * 这里再拼一句稀有精英公告（rareEliteNotice），让决定往哪走时一并读到。
 * 独立模块：不改既有精确断言的 worldStatusLine/worldStatusExLine。措辞 demo 自创。
 */
export function worldStatusRareEliteLine(tick: number, terrain: Terrain): string {
  const base = worldStatusExLine(tick, terrain)
  const notice = rareEliteNotice(tick)
  return notice === '' ? base : `${base} · ${notice}`
}
