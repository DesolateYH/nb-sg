import { describe, expect, it } from 'vitest'
import { cycleExtremesLines } from '../shared/cycleExtremes'

describe('cycleExtremes 最快与最慢回到可用', () => {
  it('已学伤害招式里一轮时长最短与最长的两招各一行', () => {
    expect(cycleExtremesLines('jianshi', 1)).toEqual([
      '最快回到可用：回风拂柳（一轮 6 秒）',
      '最慢回到可用：饮血剑舞（一轮 7 秒）',
    ])
  })

  it('没有伤害招式或未知职业返回空数组', () => {
    expect(cycleExtremesLines('xianshushi', 1)).toEqual([])
    expect(cycleExtremesLines('nope' as never, 1)).toEqual([])
  })
})
