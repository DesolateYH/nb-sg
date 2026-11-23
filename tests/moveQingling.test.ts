import { describe, expect, it } from 'vitest'
import { CLASSES, skillsOf } from '../shared/classes'
import type { AttackSpec } from '../shared/classes'

describe('官方唤灵 30 级青铃合明：减伤小法阵', () => {
  it('招式存在于唤灵技能表，按等级插在 20 与 70 级之间', () => {
    const names = CLASSES.huanling.moves.map((m) => m.name)
    const i = names.indexOf('青铃合明')
    expect(i).toBeGreaterThan(0)
    expect(CLASSES.huanling.moves[i].level).toBe(30)
    expect(CLASSES.huanling.moves[i - 1].level).toBeLessThan(30)
    expect(CLASSES.huanling.moves[i + 1].level).toBeGreaterThan(30)
  })

  it('原型是己方减伤阵法，30 级才解锁', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '青铃合明')!
    const spec = m.spec as AttackSpec
    expect(spec.kind).toBe('guard_field')
    if (spec.kind === 'guard_field') {
      expect(spec.applies.some((a) => a.id === 'xiandun')).toBe(true)
      expect(spec.radius).toBeGreaterThan(0)
      expect(spec.duration).toBeGreaterThan(0)
    }
    expect(skillsOf('huanling', 29).some((x) => x.name === '青铃合明')).toBe(false)
    expect(skillsOf('huanling', 30).some((x) => x.name === '青铃合明')).toBe(true)
  })

  it('官方出处标注 level=30', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '青铃合明')!
    expect(m.official.level).toBe(30)
  })
})
