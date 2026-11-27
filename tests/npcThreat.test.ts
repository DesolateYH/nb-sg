import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { THREATS, threatOf, threatLine, isIntimidated, threatCount, threatIds } from '../shared/social/npcThreat'

describe('NPC 威胁回应', () => {
  it('每人都有威胁回应', () => {
    for (const p of NPC_PROFILES) {
      const t = threatOf(p.id)!
      expect(t.text.length).toBeGreaterThan(0)
      expect(t.resist).toBeGreaterThanOrEqual(0)
    }
  })

  it('threatOf 返回副本，未知给 null', () => {
    const t = threatOf('huolang')!
    t.text = '污染'
    expect(threatOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(threatOf(bad)).toBeNull()
      expect(threatLine(bad)).toBe('')
      expect(isIntimidated(bad, 100)).toBe(false)
      expect(threatCount(bad)).toBe(0)
    }
  })

  it('threatIds 覆盖全部', () => {
    expect(threatIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('isIntimidated 威胁值超过抵抗才成立', () => {
    const t = threatOf('huolang')!
    expect(isIntimidated('huolang', t.resist + 1)).toBe(true)
    expect(isIntimidated('huolang', t.resist)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isIntimidated('huolang', bad)).toBe(false)
    }
  })

  it('threatLine 含回应文字', () => {
    expect(threatLine('huolang')).toContain(threatOf('huolang')!.text)
  })
})
