import { describe, expect, it } from 'vitest'
import { CLASSES } from '../shared/classes'
import { STATUSES, applyStatus, damageDealtMulOf, type StatusInstance } from '../shared/status'
import type { AttackSpec } from '../shared/classes'

describe('官方唤灵 60 级铃音琳琅：增伤小法阵', () => {
  it('招式按等级插在 30 与 70 之间，官方 level=60', () => {
    const names = CLASSES.huanling.moves.map((m) => m.name)
    const i = names.indexOf('铃音琳琅')
    expect(i).toBeGreaterThan(0)
    expect(CLASSES.huanling.moves[i].level).toBe(60)
    expect(CLASSES.huanling.moves[i].official.level).toBe(60)
    expect(CLASSES.huanling.moves[i - 1].level).toBeLessThan(60)
    expect(CLASSES.huanling.moves[i + 1].level).toBeGreaterThan(60)
  })

  it('是己方增伤阵法，挂 linyun 状态', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '铃音琳琅')!
    const spec = m.spec as AttackSpec
    expect(spec.kind).toBe('guard_field')
    if (spec.kind === 'guard_field') {
      expect(spec.applies.some((a) => a.id === 'linyun')).toBe(true)
    }
  })

  it('linyun 是有益的造成伤害提升状态，挂上后出伤乘数 >1', () => {
    expect(STATUSES.linyun.name).toBe('灵韵')
    expect(STATUSES.linyun.effect).toBe('dmgDealtMul')
    expect(STATUSES.linyun.harmful).toBe(false)
    const list: StatusInstance[] = []
    applyStatus(list, 'linyun', 9, 1.15)
    expect(damageDealtMulOf(list)).toBeCloseTo(1.15, 10)
  })
})
