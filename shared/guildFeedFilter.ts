/**
 * 帮会动态按种类筛选（纯派生，帮会页动态栏顶部的筛选按钮）。
 *
 * 「all」原样保留全部事件；某一种类只留该种类。未知种类（含原型链键）按相等比较
 * 自然匹配不到，给空数组。顺序保持输入顺序。不进协议、不进存档。
 */
import { type GuildFeedEvent, type GuildFeedKind } from './guildActivityFeed'

export function feedKindFilter(
  events: GuildFeedEvent[] | null | undefined,
  kind: GuildFeedKind | 'all',
): GuildFeedEvent[] {
  if (!Array.isArray(events)) return []
  if (kind === 'all') return events.slice()
  return events.filter((e) => typeof e === 'object' && e !== null && e.kind === kind)
}
