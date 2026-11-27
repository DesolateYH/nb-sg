import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { NEUTRALITY, neutralityOf, neutralityLine, neutralityScore, isNeutral, neutralityIds } from '../shared/jianghu/sectNeutrality'

const sects = SECTS.map((s) => s.id)

describe('门派中立', () => {
  it('每派都有中立度', () => {
    for (const id of sects) {
      const n = neutralityOf(id)!
      expect(n.text.length).toBeGreaterThan(0)
      expect(n.score).toBeGreaterThanOrEqual(0)
    }
  })

  it('neutralityOf 返回副本，未知给 null', () => {
    const n = neutralityOf(sects[0])!
    n.text = '污染'
    expect(neutralityOf(sects[0])!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(neutralityOf(bad)).toBeNull()
      expect(neutralityLine(bad)).toBe('')
      expect(neutralityScore(bad)).toBe(0)
      expect(isNeutral(bad)).toBe(false)
    }
  })

  it('neutralityIds 覆盖全部', () => {
    expect(neutralityIds()).toEqual(sects)
  })

  it('neutralityScore / isNeutral 一致', () => {
    for (const id of sects) expect(neutralityScore(id)).toBe(neutralityOf(id)!.score)
    const neutral = sects.find((id) => neutralityScore(id) >= 7)!
    expect(isNeutral(neutral)).toBe(true)
    expect(isNeutral('nope')).toBe(false)
  })

  it('neutralityLine 含文字', () => {
    expect(neutralityLine(sects[0])).toContain(neutralityOf(sects[0])!.text)
  })
})
