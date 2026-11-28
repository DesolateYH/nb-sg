import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SEASONS } from '../shared/behavior/seasonMigration'
import {
  GREETINGS, seasonGreeting, greetingFor, seasonGreetingLine, greetingSeasons,
} from '../shared/npc/npcSeasonGreeting'

describe('NPC 季节招呼', () => {
  it('每人每季都有招呼', () => {
    for (const p of NPC_PROFILES) {
      for (const s of SEASONS) expect(seasonGreeting(p.id, s.id).length).toBeGreaterThan(0)
    }
  })

  it('seasonGreeting 双向守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(seasonGreeting(bad, 'spring')).toBe('')
      expect(greetingFor(bad, 'spring', 0)).toBe('')
      expect(seasonGreetingLine(bad, 'spring')).toBe('')
      expect(greetingSeasons(bad)).toEqual([])
    }
    expect(seasonGreeting('huolang', 'nope')).toBe('')
  })

  it('greetingSeasons 列四季', () => {
    for (const p of NPC_PROFILES) {
      expect(greetingSeasons(p.id)).toEqual(SEASONS.map((s) => s.id))
    }
    expect(Object.keys(GREETINGS).length).toBe(NPC_PROFILES.length)
  })

  it('greetingFor 交谈多时改口', () => {
    const a = greetingFor('huolang', 'spring', 0)
    const b = greetingFor('huolang', 'spring', 100)
    expect(a.length).toBeGreaterThan(0)
    expect(b.length).toBeGreaterThan(0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(greetingFor('huolang', 'spring', bad)).toBe(a)
    }
  })

  it('seasonGreetingLine 含招呼文字', () => {
    expect(seasonGreetingLine('huolang', 'spring')).toContain(seasonGreeting('huolang', 'spring'))
  })
})
