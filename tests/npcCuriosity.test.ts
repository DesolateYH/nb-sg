import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { CURIOSITIES, curiosityOf, curiosityLine, curiosityLevel, isNosy, curiosityIds } from '../shared/social/npcCuriosity'

describe('NPC 好奇', () => {
  it('每人都有好奇心', () => {
    for (const p of NPC_PROFILES) {
      const c = curiosityOf(p.id)!
      expect(c.text.length).toBeGreaterThan(0)
      expect(c.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('curiosityOf 返回副本，未知给 null', () => {
    const c = curiosityOf('huolang')!
    c.text = '污染'
    expect(curiosityOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(curiosityOf(bad)).toBeNull()
      expect(curiosityLine(bad)).toBe('')
      expect(curiosityLevel(bad)).toBe(0)
      expect(isNosy(bad)).toBe(false)
    }
  })

  it('curiosityIds 覆盖全部', () => {
    expect(curiosityIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('curiosityLevel / isNosy 一致', () => {
    for (const p of NPC_PROFILES) expect(curiosityLevel(p.id)).toBe(curiosityOf(p.id)!.level)
    const nosy = NPC_PROFILES.find((p) => curiosityLevel(p.id) >= 7)!
    expect(isNosy(nosy.id)).toBe(true)
    expect(isNosy('nope')).toBe(false)
  })

  it('curiosityLine 含好奇文字', () => {
    expect(curiosityLine('huolang')).toContain(curiosityOf('huolang')!.text)
  })
})
