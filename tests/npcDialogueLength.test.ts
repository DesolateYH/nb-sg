import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { LENGTHS, lengthOf, lengthText, lengthScore, isBrief, lengthMoods } from '../shared/social/npcDialogueLength'

describe('对话长短', () => {
  it('每人都有长短表', () => {
    for (const p of NPC_PROFILES) {
      const moods = lengthMoods(p.id)
      expect(moods.length).toBeGreaterThan(0)
      for (const m of moods) expect(lengthOf(p.id, m)).toBeGreaterThan(0)
    }
  })

  it('lengthOf 双向守门', () => {
    expect(lengthOf('huolang', lengthMoods('huolang')[0])).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(lengthOf(bad, 'calm')).toBe(0)
      expect(lengthText(bad, 'calm')).toBe('')
      expect(lengthScore(bad, 'calm')).toBe(0)
      expect(isBrief(bad, 'calm')).toBe(false)
      expect(lengthMoods(bad)).toEqual([])
    }
    expect(lengthOf('huolang', 'nope')).toBe(0)
  })

  it('lengthScore 是整数，calm 比 angry 简短', () => {
    for (const p of NPC_PROFILES) {
      expect(Number.isInteger(lengthScore(p.id, 'calm'))).toBe(true)
      expect(lengthScore(p.id, 'calm')).toBeLessThan(lengthScore(p.id, 'angry'))
    }
  })

  it('isBrief 只认短句', () => {
    expect(isBrief('huolang', 'calm')).toBe(true)
    expect(isBrief('huolang', 'angry')).toBe(false)
  })

  it('lengthText 含描述', () => {
    expect(lengthText('huolang', 'calm').length).toBeGreaterThan(0)
  })
})
