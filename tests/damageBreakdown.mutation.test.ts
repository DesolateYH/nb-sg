import { describe, it, expect } from 'vitest'
import { damageBreakdown } from '../shared/damageBreakdown'

describe('damageBreakdown 变异硬化', () => {
  it('伤害为 0 的条目跳过，伤害为 1 的条目保留', () => {
    expect(damageBreakdown([{ name: '甲', damage: 0 }, { name: '乙', damage: 5 }])).toEqual([
      { name: '乙', damage: 5, pct: 100 },
    ])
    expect(damageBreakdown([{ name: '甲', damage: 1 }])).toEqual([{ name: '甲', damage: 1, pct: 100 }])
  })

  it('总伤害恰为 1 时仍然给出占比，不返回空数组', () => {
    expect(damageBreakdown([{ name: '甲', damage: 1 }])).toHaveLength(1)
  })

  it('乘以 100 溢出安全整数时退回浮点，占比向下取整（不进位）', () => {
    expect(damageBreakdown([{ name: '甲', damage: 95e12 }, { name: '乙', damage: 10e12 }])).toEqual([
      { name: '甲', damage: 95e12, pct: 90 },
      { name: '乙', damage: 10e12, pct: 9 },
    ])
  })
})
