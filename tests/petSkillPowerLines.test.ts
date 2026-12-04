import { describe, it, expect } from 'vitest'
import { petSkillPowerLines } from '../shared/petSkillPowerLines'

describe('petSkillPowerLines 已解锁技能的伤害倍率行', () => {
  it('kun 二阶：鲲跃与浩澜的倍率按原值写出，不取整', () => {
    expect(petSkillPowerLines('kun', 2)).toEqual(['鲲跃：1.6 倍普攻', '浩澜：2 倍普攻'])
  })

  it('lingdie 二阶：小数倍率保留一位以上的原始精度', () => {
    expect(petSkillPowerLines('lingdie', 2)).toEqual(['铃鸣：1 倍普攻', '灵脉：1.3 倍普攻'])
  })

  it('未解锁或未知 id 返回空数组', () => {
    expect(petSkillPowerLines('kun', 0)).toEqual([])
    expect(petSkillPowerLines('nope', 3)).toEqual([])
  })
})
