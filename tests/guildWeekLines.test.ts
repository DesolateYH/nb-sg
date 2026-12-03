import { describe, expect, it } from 'vitest'
import { guildWeekLines } from '../shared/guildWeekLines'

describe('guildWeekLines 帮会一周活动表', () => {
  it('从给定日起连排七天，每天一行：星期名 + 活动名或「空档」', () => {
    const lines = guildWeekLines(0)
    expect(lines).toHaveLength(7)
    expect(lines[0]).toBe('周一：换榜')
    expect(lines[1]).toBe('周二：空档')
    expect(lines[6]).toBe('周日：结算')
  })

  it('起始日不是周一时，从对应星期开始排，并跨过周日回绕', () => {
    const lines = guildWeekLines(5)
    expect(lines[0]).toBe('周六：空档')
    expect(lines[1]).toBe('周日：结算')
    expect(lines[2]).toBe('周一：换榜')
  })

  it('非法日序号给空数组', () => {
    expect(guildWeekLines(Number.NaN)).toEqual([])
    expect(guildWeekLines(2.5)).toEqual([])
  })
})
