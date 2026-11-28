import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  attitudeOf, attitudeBonus, attitudeLine, isReceptive, attitudeTiers,
} from '../shared/jianghu/reputationAttitude'

describe('声望对 NPC 态度', () => {
  it('态度档覆盖冷淡到敬重', () => {
    expect(attitudeTiers.length).toBeGreaterThanOrEqual(3)
    for (const t of attitudeTiers) expect(t.label.length).toBeGreaterThan(0)
  })

  it('attitudeOf 由声望与交谈次数共同决定', () => {
    for (const p of NPC_PROFILES) {
      expect(attitudeOf(p.id, 0, 0)).toBe('cold')
      expect(attitudeOf(p.id, 1000, 100)).toBe('revere')
    }
  })

  it('未知 NPC / 坏数值退到冷淡，不抛错', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(attitudeOf(bad, 1000, 100)).toBe('cold')
      expect(attitudeBonus(bad, 1000, 100)).toBe(0)
      expect(attitudeLine(bad, 1000, 100)).toBe('')
      expect(isReceptive(bad, 1000, 100)).toBe(false)
    }
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(attitudeOf('huolang', bad, bad)).toBe('cold')
    }
  })

  it('attitudeBonus 是与态度档对应的整数', () => {
    for (const p of NPC_PROFILES) {
      expect(Number.isInteger(attitudeBonus(p.id, 1000, 100))).toBe(true)
      expect(attitudeBonus(p.id, 1000, 100)).toBeGreaterThan(attitudeBonus(p.id, 0, 0))
    }
  })

  it('isReceptive 只认愿意深谈的档', () => {
    expect(isReceptive('huolang', 1000, 100)).toBe(true)
    expect(isReceptive('huolang', 0, 0)).toBe(false)
  })

  it('attitudeLine 含姓名与态度', () => {
    const line = attitudeLine('huolang', 100, 10)
    expect(line).toContain(NPC_PROFILES.find((p) => p.id === 'huolang')!.name)
  })
})
