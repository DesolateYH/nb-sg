import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  FEARS, fearOf, fearLine, isFear, fearCount, fearByTemperament,
} from '../shared/npc/npcFear'

describe('NPC 软肋', () => {
  it('每人都有软肋，由性格派生', () => {
    for (const p of NPC_PROFILES) {
      expect(fearOf(p.id)).toBe(FEARS[p.temperament])
      expect(fearOf(p.id)!.length).toBeGreaterThan(0)
    }
  })

  it('fearByTemperament 守门', () => {
    expect(fearByTemperament('精明爽朗')).toBe(FEARS['精明爽朗'])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(fearByTemperament(bad)).toBe('')
      expect(fearOf(bad)).toBe('')
      expect(fearLine(bad)).toBe('')
      expect(isFear(bad, 'x')).toBe(false)
      expect(fearCount(bad)).toBe(0)
    }
  })

  it('isFear 只认本人软肋', () => {
    for (const p of NPC_PROFILES) expect(isFear(p.id, fearOf(p.id)!)).toBe(true)
    expect(isFear('huolang', 'nope')).toBe(false)
    expect(isFear('huolang', 42)).toBe(false)
  })

  it('fearCount 为 1，fearLine 含软肋', () => {
    for (const p of NPC_PROFILES) {
      expect(fearCount(p.id)).toBe(1)
      expect(fearLine(p.id)).toContain(fearOf(p.id)!)
    }
  })
})
