import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { GAZES, gazeDurationOf, gazeLine, gazeTicks, isPiercing, gazeIds } from '../shared/dialogueview/npcGazeDuration'

describe('NPC 目光时长', () => {
  it('每人都有目光时长', () => {
    for (const p of NPC_PROFILES) {
      const g = gazeDurationOf(p.id)!
      expect(g.text.length).toBeGreaterThan(0)
      expect(g.ticks).toBeGreaterThanOrEqual(0)
    }
  })

  it('gazeDurationOf 返回副本，未知给 null', () => {
    const g = gazeDurationOf('huolang')!
    g.text = '污染'
    expect(gazeDurationOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gazeDurationOf(bad)).toBeNull()
      expect(gazeLine(bad)).toBe('')
      expect(gazeTicks(bad)).toBe(0)
      expect(isPiercing(bad)).toBe(false)
    }
  })

  it('gazeIds 覆盖全部', () => {
    expect(gazeIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('gazeTicks / isPiercing 一致', () => {
    for (const p of NPC_PROFILES) expect(gazeTicks(p.id)).toBe(gazeDurationOf(p.id)!.ticks)
    const piercing = NPC_PROFILES.find((p) => gazeTicks(p.id) >= 30)!
    expect(isPiercing(piercing.id)).toBe(true)
    expect(isPiercing('nope')).toBe(false)
  })

  it('gazeLine 含目光文字', () => {
    expect(gazeLine('huolang')).toContain(gazeDurationOf('huolang')!.text)
  })
})
