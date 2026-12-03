import { describe, expect, it } from 'vitest'
import { MOVES } from '../shared/classes'
import { moveRoleOf, moveKindLabelOf, classShapeSummary } from '../shared/moveProfile'

describe('moveProfile 招式定位', () => {
  it('每种判定原型都有中文名，且不为空', () => {
    for (const cls of Object.keys(MOVES) as (keyof typeof MOVES)[]) {
      for (const m of MOVES[cls].moves) {
        expect(moveKindLabelOf(m.spec).length).toBeGreaterThan(0)
      }
    }
  })

  it('治疗类原型归为治疗，增益与清除归为辅助，其余为伤害', () => {
    expect(moveRoleOf({ kind: 'ally_heal', range: 208, heal: 31 })).toBe('治疗')
    expect(moveRoleOf({ kind: 'ally_area', radius: 300, heal: 10 })).toBe('治疗')
    expect(moveRoleOf({ kind: 'ally_buff', range: 208, applies: [] })).toBe('辅助')
    expect(moveRoleOf({ kind: 'dispel', radius: 200 })).toBe('辅助')
    expect(moveRoleOf({ kind: 'targeted', range: 60, dmgMul: 1, dmgType: 'phys' })).toBe('伤害')
  })

  it('剑侍全部是伤害招式，仙术士有治疗与辅助', () => {
    expect(classShapeSummary('jianshi')).toBe('伤害 7 · 治疗 0 · 辅助 0')
    const xs = classShapeSummary('xianshushi')
    expect(xs).toMatch(/治疗 [1-9]/)
    expect(xs).toMatch(/辅助 [1-9]/)
  })

  it('未知职业的结构摘要为空串', () => {
    expect(classShapeSummary('nope' as never)).toBe('')
  })
})
