import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { BADGES, badgeOf, badgeColor, badgeLine, isBadge, badgeIds } from '../shared/npc/npcTitleBadge'

describe('NPC 称号徽记', () => {
  it('每人都有徽记，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const b = badgeOf(p.id)!
      expect(b.id.length).toBeGreaterThan(0)
      expect(b.color).toBeGreaterThanOrEqual(0)
      expect(b.label.length).toBeGreaterThan(0)
    }
  })

  it('badgeOf 返回副本，未知给 null', () => {
    const b = badgeOf('huolang')!
    b.label = '污染'
    expect(badgeOf('huolang')!.label).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(badgeOf(bad)).toBeNull()
      expect(badgeColor(bad)).toBe(0)
      expect(badgeLine(bad)).toBe('')
      expect(isBadge(bad, 'x')).toBe(false)
    }
  })

  it('badgeColor 与徽记一致', () => {
    for (const p of NPC_PROFILES) expect(badgeColor(p.id)).toBe(badgeOf(p.id)!.color)
  })

  it('badgeIds 列全部徽记 id，徽记互不相同', () => {
    const ids = badgeIds()
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain(badgeOf('huolang')!.id)
  })

  it('isBadge / badgeLine 守门', () => {
    const id = badgeOf('huolang')!.id
    expect(isBadge('huolang', id)).toBe(true)
    expect(isBadge('huolang', 'nope')).toBe(false)
    expect(badgeLine('huolang').length).toBeGreaterThan(0)
  })
})
