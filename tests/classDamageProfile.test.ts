import { describe, expect, it } from 'vitest'
import { classDamageProfileLines } from '../shared/classDamageProfile'

describe('classDamageProfile 职业伤害速览', () => {
  it('豪杰 25 级：列出每秒伤害最高的招式与 10 秒伤害估算', () => {
    expect(classDamageProfileLines('haojie', 25, 100)).toEqual([
      '每秒伤害最高：力斩千钧（0.28）',
      '10 秒伤害估算：1710（基础 100）',
    ])
  })

  it('没有伤害招式时只给一句说明', () => {
    expect(classDamageProfileLines('xianshushi', 1, 100)).toEqual(['暂无伤害招式'])
  })

  it('非法基础伤害或未知职业给出同一句说明', () => {
    expect(classDamageProfileLines('haojie', 25, NaN)).toEqual(['暂无伤害招式'])
    expect(classDamageProfileLines('nope' as never, 25, 100)).toEqual(['暂无伤害招式'])
  })
})
