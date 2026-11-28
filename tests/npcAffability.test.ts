import { describe, it, expect } from 'vitest'
import { AFFABILITIES, affabilityOf, affabilityLine, affabilityLevel, isAffable, affabilityIds } from '../shared/social/npcAffability'

describe('NPC 亲和', () => {
  it('每人都有亲和记录', () => {
    for (const key of Object.keys(AFFABILITIES)) {
      const v = affabilityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('affabilityOf 返回副本，未知给 null', () => {
    const key = Object.keys(AFFABILITIES)[0]
    const v = affabilityOf(key)!
    v.text = '污染'
    expect(affabilityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(affabilityOf(bad)).toBeNull()
      expect(affabilityLine(bad)).toBe('')
      expect(affabilityLevel(bad)).toBe(0)
      expect(isAffable(bad)).toBe(false)
    }
  })

  it('affabilityIds 与表键一致', () => {
    expect(affabilityIds()).toEqual(Object.keys(AFFABILITIES))
  })

  it('affabilityLevel / isAffable 一致', () => {
    for (const key of Object.keys(AFFABILITIES)) expect(affabilityLevel(key)).toBe(affabilityOf(key)!.level)
    const hit = Object.keys(AFFABILITIES).find((k) => affabilityLevel(k) >= 7)!
    expect(isAffable(hit)).toBe(true)
    expect(isAffable('nope')).toBe(false)
  })

  it('affabilityLine 含文字', () => {
    const key = Object.keys(AFFABILITIES)[0]
    expect(affabilityLine(key)).toContain(affabilityOf(key)!.text)
  })
})
