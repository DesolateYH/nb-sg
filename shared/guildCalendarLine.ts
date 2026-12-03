/**
 * 帮会日历一行提示（纯派生，给帮会面板顶部用）。
 *
 * 由 nextGuildActivity 现算：当天有活动写「今日·活动名：提示」，否则写
 * 「明日」或「N天后」加活动名。日序号非法给空串，面板就不显示这一行。
 * 不进协议、不进存档。
 */
import { nextGuildActivity } from './guildCalendar'

export function guildCalendarLine(dayIndex: number): string {
  const hit = nextGuildActivity(dayIndex)
  if (hit === null) return ''
  const { activity, daysAhead } = hit
  const when = daysAhead === 0 ? '今日' : daysAhead === 1 ? '明日' : `${daysAhead}天后`
  return `${when}·${activity.name}：${activity.hint}`
}
