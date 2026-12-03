import { describe, expect, it } from 'vitest'
import {
  GUILD_CALENDAR,
  guildActivityOn,
  guildWeekdayName,
  nextGuildActivity,
} from '../shared/guildCalendar'

describe('guildCalendar 帮会活动日历', () => {
  it('周序号按 7 天循环，负数日序号也落在周一到周日之间', () => {
    expect(guildWeekdayName(0)).toBe('周一')
    expect(guildWeekdayName(6)).toBe('周日')
    expect(guildWeekdayName(7)).toBe('周一')
    expect(guildWeekdayName(-1)).toBe('周日')
  })

  it('非安全整数的日序号给 null，不做任何活动', () => {
    expect(guildWeekdayName(1.5)).toBeNull()
    expect(guildWeekdayName(Number.NaN)).toBeNull()
    expect(guildWeekdayName(Number.POSITIVE_INFINITY)).toBeNull()
    expect(guildActivityOn(1.5)).toBeNull()
    expect(nextGuildActivity(Number.NaN)).toBeNull()
  })

  it('当天有活动就返回该活动，空档返回 null', () => {
    expect(guildActivityOn(0)?.id).toBe('taskRefresh')
    expect(guildActivityOn(1)).toBeNull()
    expect(guildActivityOn(7)?.id).toBe('taskRefresh')
  })

  it('nextGuildActivity 从当天起找，当天有活动则 daysAhead 为 0', () => {
    const hit = nextGuildActivity(4)
    expect(hit).not.toBeNull()
    expect(hit!.activity.id).toBe('hallMeet')
    expect(hit!.daysAhead).toBe(0)
  })

  it('nextGuildActivity 跳过空档往后找，负数日序号同样回绕', () => {
    // 周六(5) 空档，下一个活动是周日(6)，隔 1 天
    expect(nextGuildActivity(5)).toEqual({ activity: GUILD_CALENDAR[6], daysAhead: 1 })
    // 周二(1) 空档，下一个是周三(2)，隔 1 天
    expect(nextGuildActivity(1)).toEqual({ activity: GUILD_CALENDAR[2], daysAhead: 1 })
    // 周日(6) 当天就有结算，daysAhead 为 0
    expect(nextGuildActivity(6)).toEqual({ activity: GUILD_CALENDAR[6], daysAhead: 0 })
    // -1 按周日算，同样当天命中
    expect(nextGuildActivity(-1)).toEqual({ activity: GUILD_CALENDAR[6], daysAhead: 0 })
  })

  it('日历表每项都带 id/name/hint，且 id 互不重复', () => {
    const acts = GUILD_CALENDAR.filter((a) => a !== null)
    expect(acts.length).toBeGreaterThan(0)
    const ids = new Set(acts.map((a) => a!.id))
    expect(ids.size).toBe(acts.length)
    for (const a of acts) {
      expect(a!.name.length).toBeGreaterThan(0)
      expect(a!.hint.length).toBeGreaterThan(0)
    }
    expect(GUILD_CALENDAR).toHaveLength(7)
  })
})
