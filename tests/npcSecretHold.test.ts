import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { HOLDS, holdOf, holdLine, isHolding, holdCount, holdIds } from '../shared/rumor/npcSecretHold'

describe('NPC 守密', () => {
  it('每人都有守密条目', () => {
    for (const p of NPC_PROFILES) {
      const h = holdOf(p.id)!
      expect(h.secret.length).toBeGreaterThan(0)
      expect(h.leakTrust).toBeGreaterThan(0)
    }
  })

  it('holdOf 返回副本，未知给 null', () => {
    const h = holdOf('huolang')!
    h.secret = '污染'
    expect(holdOf('huolang')!.secret).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(holdOf(bad)).toBeNull()
      expect(holdLine(bad)).toBe('')
      expect(isHolding(bad)).toBe(false)
      expect(holdCount(bad)).toBe(0)
    }
  })

  it('holdIds 覆盖全部 NPC', () => {
    expect(holdIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('isHolding 只认够信任才守密', () => {
    const h = holdOf('huolang')!
    expect(isHolding('huolang', h.leakTrust)).toBe(true)
    expect(isHolding('huolang', h.leakTrust - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isHolding('huolang', bad)).toBe(false)
    }
  })

  it('holdLine 含秘密文字', () => {
    expect(holdLine('huolang')).toContain(holdOf('huolang')!.secret)
  })
})
