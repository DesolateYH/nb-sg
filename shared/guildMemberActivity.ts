/**
 * 帮会成员活跃度（纯派生，全新帮会玩法）。
 *
 * 由「上次露面的日序号」与「今天的日序号」现算一档活跃度，两端同值，不进协议、不进存档。
 * 上次露面在今天之后（时钟偏差）按今日算；日序号非法给 null，不猜。
 * ⚠ 两个天数阈值与四档文案是 demo 自创。
 */

/** 几天内露面算「近期」。⚠ demo 自创 */
export const ACTIVE_RECENT_DAYS = 3

/** 几天内露面算「许久未来」之前的一档。⚠ demo 自创 */
export const ACTIVE_IDLE_DAYS = 7

export type ActivityLevel = 'online' | 'recent' | 'idle' | 'away'

export interface MemberActivity {
  level: ActivityLevel
  label: string
  daysAgo: number
}

const LABEL: Record<ActivityLevel, string> = {
  online: '今日在线',
  recent: '近期露面',
  idle: '许久未来',
  away: '久未露面',
}

/** 上次露面日 → 活跃度；任一日序号非法给 null */
export function memberActivity(
  lastActiveDay: number | null | undefined,
  today: number,
): MemberActivity | null {
  if (lastActiveDay == null || !Number.isSafeInteger(lastActiveDay)) return null
  if (!Number.isSafeInteger(today)) return null
  const daysAgo = Math.max(0, today - lastActiveDay)
  let level: ActivityLevel
  if (daysAgo === 0) level = 'online'
  else if (daysAgo <= ACTIVE_RECENT_DAYS) level = 'recent'
  else if (daysAgo <= ACTIVE_IDLE_DAYS) level = 'idle'
  else level = 'away'
  return { level, label: LABEL[level], daysAgo }
}
