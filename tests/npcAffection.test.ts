import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { AFFECTIONS, affectionOf, affectionLine, isAffectionate, affectionTiers } from '../shared/social/npcAffection'

describe('亲昵称呼', () => {
  it('每人都有亲昵称呼表', () => {
    for (const p of NPC_PROFILES) {
      for (const t of affectionTiers()) expect(affectionOf(p.id, t).length).toBeGreaterThan(0)
    }
  })

  it('affectionOf 双向守门', () => {
    expect(affectionOf('huolang', affectionTiers()[0]).length).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(affectionOf(bad, 'stranger')).toBe('')
      expect(affectionLine(bad, 'stranger')).toBe('')
      expect(isAffectionate(bad, 'stranger')).toBe(false)
      expect(affectionTiers(bad)).toEqual([])
    }
    expect(affectionOf('huolang', 'nope')).toBe('')
  })

  it('affectionTiers 含陌生与信赖', () => {
    expect(affectionTiers()).toContain('stranger')
    expect(affectionTiers()).toContain('trusted')
    expect(Object.keys(AFFECTIONS).length).toBe(NPC_PROFILES.length)
  })

  it('isAffectionate 只认信赖档', () => {
    expect(isAffectionate('huolang', 'trusted')).toBe(true)
    expect(isAffectionate('huolang', 'stranger')).toBe(false)
  })

  it('affectionLine 含称呼', () => {
    expect(affectionLine('huolang', 'trusted')).toContain(affectionOf('huolang', 'trusted'))
  })
})
