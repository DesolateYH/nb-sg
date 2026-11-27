import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { REASONS, reasonOf, reasonLine, reasonCount, isReason, reasonMoods } from '../shared/npc/npcMoodReason'

describe('NPC 心情缘由', () => {
  it('每人都有心情缘由表', () => {
    for (const p of NPC_PROFILES) {
      const moods = reasonMoods(p.id)
      expect(moods.length).toBeGreaterThan(0)
      for (const m of moods) expect(reasonOf(p.id, m).length).toBeGreaterThan(0)
    }
  })

  it('reasonOf 双向守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(reasonOf(bad, 'happy')).toBe('')
      expect(reasonLine(bad, 'happy')).toBe('')
      expect(reasonCount(bad)).toBe(0)
      expect(isReason(bad, 'x')).toBe(false)
      expect(reasonMoods(bad)).toEqual([])
    }
    expect(reasonOf('huolang', 'nope')).toBe('')
  })

  it('reasonCount 与心情数一致', () => {
    for (const p of NPC_PROFILES) expect(reasonCount(p.id)).toBe(reasonMoods(p.id).length)
  })

  it('isReason 只认缘由文字', () => {
    const m = reasonMoods('huolang')[0]
    expect(isReason('huolang', reasonOf('huolang', m))).toBe(true)
    expect(isReason('huolang', 'nope')).toBe(false)
    expect(isReason('huolang', 42)).toBe(false)
  })

  it('reasonLine 含缘由', () => {
    const m = reasonMoods('huolang')[0]
    expect(reasonLine('huolang', m)).toContain(reasonOf('huolang', m))
  })
})
