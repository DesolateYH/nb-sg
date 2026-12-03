/**
 * 最近一条帮会动态（纯派生，帮会页顶部的一行跑马灯）。
 *
 * 直接取 feedLines 的第一条（已按日序号新到旧排好、滤掉了非法条目）。
 * 没有可显示的动态给空串。不进协议、不进存档。
 */
import { feedLines, type GuildFeedEvent } from './guildActivityFeed'

export function latestFeedLine(events: GuildFeedEvent[] | null | undefined): string {
  const first = feedLines(events)[0]
  return first ? first.text : ''
}
