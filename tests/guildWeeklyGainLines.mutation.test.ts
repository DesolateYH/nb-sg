import { describe, expect, it } from 'vitest'
import { weeklyGainLines } from '../shared/guildWeeklyGainLines'

const EMPTY = '本周暂无新增贡献'

describe('guildWeeklyGainLines 变异硬化', () => {
  it('null 与非对象的行被忽略，不抛错，也不当作有效行画出来', () => {
    expect(() => weeklyGainLines([null, 5] as never)).not.toThrow()
    expect(weeklyGainLines([null, 5] as never)).toEqual([EMPTY])
  })

  it('本周增量恰为 1 的行仍然计入，不被当成无增量', () => {
    const lines = weeklyGainLines([{ rank: 1, name: '甲', gain: 1 }] as never)
    expect(lines).not.toEqual([EMPTY])
  })
})
