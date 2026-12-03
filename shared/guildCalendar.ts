/**
 * 帮会活动日历（纯数据，全新帮会玩法）。
 *
 * 以「日序号」（调用方按日历现算、两端同值的整数天数）为输入，7 天一循环：
 * 0 = 周一，6 = 周日。每天至多一项帮会活动，空档为 null。
 * 不进协议、不进存档，两端各自现算即可。
 * ⚠ 活动名与每周排布是 demo 自创——官方无帮会活动日历考据。
 */

export interface GuildActivity {
  id: string
  name: string
  hint: string
}

const WEEKDAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] as const

/** 七天的排布，下标即周序号。⚠ demo 自创：周一换榜、周三捐献、周五议事、周日结算 */
export const GUILD_CALENDAR: (GuildActivity | null)[] = [
  { id: 'taskRefresh', name: '换榜', hint: '帮会任务本周轮换，可去任务板接新令' },
  null,
  { id: 'donateDay', name: '捐献日', hint: '捐献资金可换取贡献，按日有上限' },
  null,
  { id: 'hallMeet', name: '议事', hint: '堂主议事，可发一条帮会公告' },
  null,
  { id: 'contribSettle', name: '结算', hint: '贡献榜按周结算，看看自己的名次' },
]

/** 日序号 → 周序号（0..6）；非安全整数给 null */
function weekIndexOf(dayIndex: number): number | null {
  if (!Number.isSafeInteger(dayIndex)) return null
  return ((dayIndex % 7) + 7) % 7
}

/** 日序号对应的星期名；非安全整数给 null */
export function guildWeekdayName(dayIndex: number): string | null {
  const w = weekIndexOf(dayIndex)
  return w === null ? null : WEEKDAY_NAMES[w]
}

/** 当天的帮会活动；空档或坏日序号给 null */
export function guildActivityOn(dayIndex: number): GuildActivity | null {
  const w = weekIndexOf(dayIndex)
  return w === null ? null : GUILD_CALENDAR[w]
}

/**
 * 从当天起（含当天）往后七天内找第一项活动。daysAhead 为 0 表示就是今天。
 * 七天内都没有活动（或坏日序号）给 null。
 */
export function nextGuildActivity(
  dayIndex: number,
): { activity: GuildActivity; daysAhead: number } | null {
  const w = weekIndexOf(dayIndex)
  if (w === null) return null
  for (let i = 0; i < 7; i++) {
    const a = GUILD_CALENDAR[(w + i) % 7]
    if (a !== null) return { activity: a, daysAhead: i }
  }
  return null
}
