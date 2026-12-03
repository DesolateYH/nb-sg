import { describe, expect, it } from 'vitest'
import { guildCalendarLine } from '../shared/guildCalendarLine'

describe('guildCalendarLine 帮会日历一行提示', () => {
  it('当天有活动：「今日·活动名：提示」', () => {
    expect(guildCalendarLine(0)).toBe('今日·换榜：帮会任务本周轮换，可去任务板接新令')
  })

  it('当天空档、明天有活动：「明日·活动名：提示」', () => {
    expect(guildCalendarLine(1)).toBe('明日·捐献日：捐献资金可换取贡献，按日有上限')
    expect(guildCalendarLine(3)).toBe('明日·议事：堂主议事，可发一条帮会公告')
  })

  it('坏日序号给空串，不显示任何提示', () => {
    expect(guildCalendarLine(Number.NaN)).toBe('')
    expect(guildCalendarLine(1.5)).toBe('')
  })
})
