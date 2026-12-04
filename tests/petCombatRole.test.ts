import { describe, it, expect } from 'vitest'
import { petCombatRole } from '../shared/petCombatRole'

describe('petCombatRole 宠物出场定位（取四维最高项）', () => {
  it('kun 一级以体质最高，定位守御型', () => {
    expect(petCombatRole('kun', 1)).toEqual({ role: 'tizhi', label: '守御型' })
  })

  it('lingdie 一级以敏捷最高，定位迅捷型', () => {
    expect(petCombatRole('lingdie', 1)).toEqual({ role: 'minjie', label: '迅捷型' })
  })

  it('xueling 一级以智力最高，定位法攻型', () => {
    expect(petCombatRole('xueling', 1)).toEqual({ role: 'zhili', label: '法攻型' })
  })

  it('进化后按新形态的成长重新定位：lingdie 十一级迅捷，十二级进化为雪铃后法攻', () => {
    expect(petCombatRole('lingdie', 11)?.role).toBe('minjie')
    expect(petCombatRole('lingdie', 12)?.role).toBe('zhili')
  })

  it('未知 id 返回 null，非有限等级按一级处理', () => {
    expect(petCombatRole('nope', 5)).toBeNull()
    expect(petCombatRole('lingdie', Number.NaN)?.role).toBe('minjie')
  })
})
