/**
 * 花名册活跃一行（纯派生，把 activityBreakdown 的结果拼成一句话）。
 *
 * 依次写四档人数；露面未知的不写进这一行。四档全为 0 时给空串，面板就不显示。
 * 不进协议、不进存档。文案措辞是 demo 自创。
 */
import type { ActivityBreakdown } from './guildActivityBreakdown'

export function presenceLine(b: ActivityBreakdown): string {
  if (b.online + b.recent + b.idle + b.away === 0) return ''
  return `今日在线 ${b.online} 人 · 近期 ${b.recent} 人 · 许久未来 ${b.idle} 人 · 久未露面 ${b.away} 人`
}
