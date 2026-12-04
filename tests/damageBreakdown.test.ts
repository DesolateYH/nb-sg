import { describe, it, expect } from 'vitest'
import { damageBreakdown } from '../shared/damageBreakdown'

describe('damageBreakdown 战斗结束后按来源汇总的伤害构成', () => {
  it('同名来源合并，按伤害降序，占比向下取整', () => {
    expect(damageBreakdown([
      { name: '甲', damage: 30 },
      { name: '乙', damage: 10 },
      { name: '甲', damage: 20 },
    ])).toEqual([
      { name: '甲', damage: 50, pct: 83 },
      { name: '乙', damage: 10, pct: 16 },
    ])
  })

  it('伤害相同时按名称升序，保证输出稳定', () => {
    const rows = damageBreakdown([{ name: '丙', damage: 5 }, { name: '乙', damage: 5 }])
    expect(rows.map((r) => r.name)).toEqual(['丙', '乙'].sort())
  })

  it('坏条目跳过；名称为 __proto__ 等键也能正常统计', () => {
    expect(damageBreakdown([
      null,
      { name: 1, damage: 4 },
      { name: '甲', damage: -2 },
      { name: '__proto__', damage: 5 },
    ])).toEqual([{ name: '__proto__', damage: 5, pct: 100 }])
  })

  it('空输入、非数组与总伤害溢出时返回空数组', () => {
    expect(damageBreakdown([])).toEqual([])
    expect(damageBreakdown('nope')).toEqual([])
    const big = Number.MAX_SAFE_INTEGER
    expect(damageBreakdown([{ name: '甲', damage: big }, { name: '乙', damage: big }])).toEqual([])
  })
})
