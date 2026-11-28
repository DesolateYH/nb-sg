import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  REGRETS, regretOf, regretLine, isRegret, regretCount, regretByOrigin,
} from '../shared/npc/npcRegret'

describe('NPC 憾事', () => {
  it('每人都有憾事，由籍贯派生', () => {
    for (const p of NPC_PROFILES) {
      expect(regretOf(p.id)).toBe(REGRETS[p.origin])
      expect(regretOf(p.id)!.length).toBeGreaterThan(0)
    }
  })

  it('regretByOrigin 守门', () => {
    expect(regretByOrigin('巴郡')).toBe(REGRETS['巴郡'])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(regretByOrigin(bad)).toBe('')
      expect(regretOf(bad)).toBe('')
      expect(regretLine(bad)).toBe('')
      expect(isRegret(bad, 'x')).toBe(false)
      expect(regretCount(bad)).toBe(0)
    }
  })

  it('isRegret 只认本人憾事', () => {
    for (const p of NPC_PROFILES) expect(isRegret(p.id, regretOf(p.id)!)).toBe(true)
    expect(isRegret('huolang', 'nope')).toBe(false)
  })

  it('regretCount 为 1，regretLine 含憾事', () => {
    for (const p of NPC_PROFILES) {
      expect(regretCount(p.id)).toBe(1)
      expect(regretLine(p.id)).toContain(regretOf(p.id)!)
    }
  })
})
