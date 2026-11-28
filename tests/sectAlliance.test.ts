import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { ALLIANCES, allianceOf, allianceLine, isAllied, alliancePairs } from '../shared/jianghu/sectAlliance'

const sects = SECTS.map((s) => s.id)

describe('门派同盟', () => {
  it('同盟对都是有效门派，无自结', () => {
    expect(ALLIANCES.length).toBeGreaterThan(0)
    for (const [a, b] of ALLIANCES) {
      expect(sects).toContain(a)
      expect(sects).toContain(b)
      expect(a).not.toBe(b)
    }
  })

  it('allianceOf 两序同值，未知给 null', () => {
    const [a, b] = ALLIANCES[0]
    expect(allianceOf(a, b)).toEqual(allianceOf(b, a))
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(allianceOf(bad, a)).toBeNull()
      expect(allianceLine(bad, a)).toBe('')
      expect(isAllied(bad, a)).toBe(false)
    }
    expect(allianceOf(a, a)).toBeNull()
  })

  it('alliancePairs 列全部同盟对', () => {
    expect(alliancePairs()).toEqual(ALLIANCES.map((p) => [...p]))
  })

  it('isAllied 只认真实同盟', () => {
    for (const [a, b] of ALLIANCES) {
      expect(isAllied(a, b)).toBe(true)
      expect(isAllied(b, a)).toBe(true)
    }
    expect(isAllied(sects[0], sects[0])).toBe(false)
  })

  it('allianceLine 含门派名', () => {
    const [a, b] = ALLIANCES[0]
    expect(allianceLine(a, b)).toContain(a)
    expect(allianceLine(a, b)).toContain(b)
  })
})
