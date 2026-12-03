/**
 * 帮会一周活动表（纯派生，帮会页「本周安排」一览）。
 *
 * 从给定日序号起连排七天，每天一行「星期：活动名」，空档写「空档」。
 * 坏日序号给空数组。基于 guildCalendar 的排布现算，不进协议、不进存档。
 */
import { guildActivityOn, guildWeekdayName } from './guildCalendar'

export function guildWeekLines(dayIndex: number): string[] {
  if (guildWeekdayName(dayIndex) === null) return []
  const lines: string[] = []
  for (let i = 0; i < 7; i++) {
    const d = dayIndex + i
    const act = guildActivityOn(d)
    lines.push(`${guildWeekdayName(d)}：${act ? act.name : '空档'}`)
  }
  return lines
}
