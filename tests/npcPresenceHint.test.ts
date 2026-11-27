import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { HINTS, hintOf, hintLine, hintPriority, isUrgentHint, hintIds } from '../shared/worldnpc/npcPresenceHint'

describe('NPC 在场提示', () => {
  it('每人都有在场提示', () => {
    for (const p of NPC_PROFILES) {
      const h = hintOf(p.id)!
      expect(h.text.length).toBeGreaterThan(0)
      expect(h.priority).toBeGreaterThan(0)
    }
  })

  it('hintOf 返回副本，未知给 null', () => {
    const h = hintOf('huolang')!
    h.text = '污染'
    expect(hintOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hintOf(bad)).toBeNull()
      expect(hintLine(bad)).toBe('')
      expect(hintPriority(bad)).toBe(0)
      expect(isUrgentHint(bad)).toBe(false)
    }
  })

  it('hintIds 覆盖全部', () => {
    expect(hintIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('hintPriority / isUrgentHint 一致', () => {
    for (const p of NPC_PROFILES) expect(hintPriority(p.id)).toBe(hintOf(p.id)!.priority)
    const urgent = NPC_PROFILES.find((p) => hintPriority(p.id) >= 5)!
    expect(isUrgentHint(urgent.id)).toBe(true)
    expect(isUrgentHint('nope')).toBe(false)
  })

  it('hintLine 含提示文字', () => {
    expect(hintLine('huolang')).toContain(hintOf('huolang')!.text)
  })
})
