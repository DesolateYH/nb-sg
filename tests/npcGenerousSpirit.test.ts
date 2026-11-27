import { describe, it, expect } from 'vitest'
import { GENEROUSSPIRITS, generousSpiritOf, generousSpiritLine, generousSpiritLevel, isGenerousSpirit, generousSpiritIds } from '../shared/social/npcGenerousSpirit'

describe('NPC 大度', () => {
  it('每人都有大度记录', () => {
    for (const key of Object.keys(GENEROUSSPIRITS)) {
      const v = generousSpiritOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('generousSpiritOf 返回副本，未知给 null', () => {
    const key = Object.keys(GENEROUSSPIRITS)[0]
    const v = generousSpiritOf(key)!
    v.text = '污染'
    expect(generousSpiritOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(generousSpiritOf(bad)).toBeNull()
      expect(generousSpiritLine(bad)).toBe('')
      expect(generousSpiritLevel(bad)).toBe(0)
      expect(isGenerousSpirit(bad)).toBe(false)
    }
  })

  it('generousSpiritIds 与表键一致', () => {
    expect(generousSpiritIds()).toEqual(Object.keys(GENEROUSSPIRITS))
  })

  it('generousSpiritLevel / isGenerousSpirit 一致', () => {
    for (const key of Object.keys(GENEROUSSPIRITS)) expect(generousSpiritLevel(key)).toBe(generousSpiritOf(key)!.level)
    const hit = Object.keys(GENEROUSSPIRITS).find((k) => generousSpiritLevel(k) >= 7)!
    expect(isGenerousSpirit(hit)).toBe(true)
    expect(isGenerousSpirit('nope')).toBe(false)
  })

  it('generousSpiritLine 含文字', () => {
    const key = Object.keys(GENEROUSSPIRITS)[0]
    expect(generousSpiritLine(key)).toContain(generousSpiritOf(key)!.text)
  })
})
