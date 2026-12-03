import { describe, expect, it } from 'vitest'
import { skillBarReadinessLines } from '../shared/skillBarReadiness'

describe('skillBarReadiness 技能栏冷却列表', () => {
  it('按已学招式的顺序，每招一行：名字加就绪或剩余秒数', () => {
    expect(skillBarReadinessLines('jianshi', 1, [0, 3.04])).toEqual([
      '饮血剑舞：就绪',
      '回风拂柳：还剩 3.0 秒',
    ])
  })

  it('没有冷却记录的槽位按就绪处理，未知职业返回空数组', () => {
    expect(skillBarReadinessLines('jianshi', 1, [])).toEqual(['饮血剑舞：就绪', '回风拂柳：就绪'])
    expect(skillBarReadinessLines('nope' as never, 1, [0])).toEqual([])
  })
})
