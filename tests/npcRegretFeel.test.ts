import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { REGRETS, regretOf, regretLine, regretLevel, isRemorseful, regretIds } from '../shared/social/npcRegretFeel'

describe('NPC 悔意', () => {
  it('每人都有悔意', () => {
    for (const p of NPC_PROFILES) {
      const v = regretOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('regretOf 返回副本，未知给 null', () => {
    const v = regretOf('huolang')!
    v.text = '污染'
    expect(regretOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(regretOf(bad)).toBeNull()
      expect(regretLine(bad)).toBe('')
      expect(regretLevel(bad)).toBe(0)
      expect(isRemorseful(bad)).toBe(false)
    }
  })

  it('regretIds 覆盖全部', () => {
    expect(regretIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('regretLevel / isRemorseful 一致', () => {
    for (const p of NPC_PROFILES) expect(regretLevel(p.id)).toBe(regretOf(p.id)!.level)
    const hit = NPC_PROFILES.find((p) => regretLevel(p.id) >= 6)!
    expect(isRemorseful(hit.id)).toBe(true)
    expect(isRemorseful('nope')).toBe(false)
  })

  it('regretLine 含悔意文字', () => {
    expect(regretLine('huolang')).toContain(regretOf('huolang')!.text)
  })
})
