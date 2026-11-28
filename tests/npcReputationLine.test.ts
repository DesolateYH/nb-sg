import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  REMARKS, remarkOf, remarkLine, remarkTone, isPraising, remarkTiers,
} from '../shared/npc/npcReputationLine'

describe('NPC 声望评语', () => {
  it('每人都有评语表', () => {
    for (const p of NPC_PROFILES) {
      const table = REMARKS[p.id]
      for (const t of remarkTiers()) expect(table[t].length).toBeGreaterThan(0)
    }
  })

  it('remarkOf 按声望档取，未知给空串', () => {
    for (const p of NPC_PROFILES) expect(remarkOf(p.id, 0).length).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(remarkOf(bad, 0)).toBe('')
      expect(remarkLine(bad, 0)).toBe('')
      expect(remarkTone(bad, 0)).toBe('')
      expect(isPraising(bad, 0)).toBe(false)
    }
  })

  it('remarkTiers 含低中高三档', () => {
    const tiers = remarkTiers()
    expect(tiers.length).toBeGreaterThanOrEqual(3)
    expect(tiers).toContain('low')
    expect(tiers).toContain('high')
  })

  it('remarkTone 与 isPraising 一致', () => {
    for (const p of NPC_PROFILES) {
      expect(remarkTone(p.id, 100)).toBe('praise')
      expect(isPraising(p.id, 100)).toBe(true)
      expect(isPraising(p.id, 0)).toBe(false)
    }
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isPraising('huolang', bad)).toBe(false)
    }
  })

  it('remarkLine 含评语文字', () => {
    expect(remarkLine('huolang', 100)).toContain(remarkOf('huolang', 100))
  })
})
