import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { INHERITANCE, inheritanceOf, inheritLine, isInherited, inheritIds } from '../shared/social/npcTitleInheritance'

describe('称号传承', () => {
  it('每人都有称号传承', () => {
    for (const p of NPC_PROFILES) {
      const i = inheritanceOf(p.id)!
      expect(i.from.length).toBeGreaterThan(0)
      expect(i.title.length).toBeGreaterThan(0)
    }
  })

  it('inheritanceOf 返回副本，未知给 null', () => {
    const i = inheritanceOf('huolang')!
    i.title = '污染'
    expect(inheritanceOf('huolang')!.title).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(inheritanceOf(bad)).toBeNull()
      expect(inheritLine(bad)).toBe('')
      expect(isInherited(bad, 'x')).toBe(false)
    }
  })

  it('inheritIds 覆盖全部', () => {
    expect(inheritIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('isInherited 只认真实称号', () => {
    const i = inheritanceOf('huolang')!
    expect(isInherited('huolang', i.title)).toBe(true)
    expect(isInherited('huolang', 'nope')).toBe(false)
    expect(isInherited('huolang', 42)).toBe(false)
  })

  it('inheritLine 含称号', () => {
    expect(inheritLine('huolang')).toContain(inheritanceOf('huolang')!.title)
  })
})
