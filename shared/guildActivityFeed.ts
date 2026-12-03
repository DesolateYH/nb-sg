/**
 * 帮会动态流（纯派生，帮会页的「近况」栏）。
 *
 * 把帮会事件（加入、离开、捐献、完成任务、发公告）变成一句话，按日序号新到旧排列，
 * 最多留 FEED_MAX 条。未知种类用自有键查表（不让 constructor 之类漏进来）；
 * 空名字与非法日序号滤掉。不进协议、不进存档。
 * ⚠ 动态句式与上限是 demo 自创。
 */

export type GuildFeedKind = 'join' | 'leave' | 'donate' | 'task' | 'announce'

export interface GuildFeedEvent {
  kind: GuildFeedKind
  actor: string
  day: number
}

export interface GuildFeedLine {
  text: string
  day: number
}

/** 最多留几条动态。⚠ demo 自创 */
export const FEED_MAX = 15

const VERB: Record<GuildFeedKind, string> = {
  join: '加入了帮会',
  leave: '离开了帮会',
  donate: '捐献了资金',
  task: '完成了帮会任务',
  announce: '发布了公告',
}

export function feedLines(events: GuildFeedEvent[] | null | undefined): GuildFeedLine[] {
  if (!Array.isArray(events)) return []
  const ok = events.filter(
    (e) =>
      typeof e === 'object' &&
      e !== null &&
      Object.prototype.hasOwnProperty.call(VERB, e.kind) &&
      typeof e.actor === 'string' &&
      e.actor.length > 0 &&
      Number.isSafeInteger(e.day),
  )
  ok.sort((a, b) => b.day - a.day)
  return ok.slice(0, FEED_MAX).map((e) => ({ text: `${e.actor}${VERB[e.kind]}`, day: e.day }))
}
