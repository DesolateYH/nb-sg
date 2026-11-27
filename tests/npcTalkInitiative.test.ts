import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  INITIATIVE, initiativeOf, initiativeLine, isForward, initiativeScore, initiativeFam,
} from '../shared/social/npcTalkInitiative'

describe('搭话主动权', () => {
  it('每人都有主动性表', () => {
    for (const p of NPC_PROFILES) {
      const fam = initiativeFam(p.id)
      expect(fam.length).toBeGreaterThan(0)
      for (const f of fam) expect(initiativeOf(p.id, f).length).toBeGreaterThan(0)
    }
  })

  it('initiativeOf 双向守门', () => {
    expect(initiativeOf('huolang', initiativeFam('huolang')[0]).length).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(initiativeOf(bad, 'stranger')).toBe('')
      expect(initiativeLine(bad, 'stranger')).toBe('')
      expect(isForward(bad, 'stranger')).toBe(false)
      expect(initiativeScore(bad, 'stranger')).toBe(0)
      expect(initiativeFam(bad)).toEqual([])
    }
    expect(initiativeOf('huolang', 'nope')).toBe('')
  })

  it('initiativeFam 含陌生与信赖', () => {
    const fam = initiativeFam('huolang')
    expect(fam).toContain('stranger')
    expect(fam).toContain('trusted')
    expect(Object.keys(INITIATIVE).length).toBe(NPC_PROFILES.length)
  })

  it('initiativeScore 越高越主动', () => {
    expect(initiativeScore('huolang', 'trusted')).toBeGreaterThan(initiativeScore('huolang', 'stranger'))
    expect(isForward('huolang', 'trusted')).toBe(true)
    expect(isForward('huolang', 'stranger')).toBe(false)
  })

  it('initiativeLine 含台词', () => {
    const f = initiativeFam('huolang')[0]
    expect(initiativeLine('huolang', f)).toContain(initiativeOf('huolang', f))
  })
})
