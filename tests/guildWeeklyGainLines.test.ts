import { describe, expect, it } from 'vitest'
import { weeklyGainLines } from '../shared/guildWeeklyGainLines'
import type { WeeklyGainRow } from '../shared/guildWeeklyGain'

const row = (rank: number, name: string, gain: number): WeeklyGainRow => ({ rank, id: `id${rank}`, name, gain })

describe('weeklyGainLines 周增量榜的文字行', () => {
  it('每名一行「名次. 名字 +增量」，顺序与输入一致', () => {
    expect(weeklyGainLines([row(1, '小满', 40), row(2, '阿木', 12)])).toEqual(['1. 小满 +40', '2. 阿木 +12'])
  })

  it('没有任何增量时给一句占位文案', () => {
    expect(weeklyGainLines([])).toEqual(['本周暂无新增贡献'])
    expect(weeklyGainLines(null)).toEqual(['本周暂无新增贡献'])
  })

  it('非法行（增量非正整数、名字非字符串）跳过，全部非法时同样给占位', () => {
    const bad = [row(1, '甲', 0), row(2, '乙', -3), row(3, '丙', 1.5), row(4, 7 as unknown as string, 9)]
    expect(weeklyGainLines(bad)).toEqual(['本周暂无新增贡献'])
    expect(weeklyGainLines([row(1, '丁', 5), row(2, '戊', Number.NaN)])).toEqual(['1. 丁 +5'])
  })
})
