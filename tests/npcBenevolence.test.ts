import { describe, it, expect } from 'vitest'
import { BENEVOLENCES, benevolenceOf, benevolenceLine, benevolenceLevel, isBenevolent, benevolenceIds } from '../shared/social/npcBenevolence'

describe('NPC 善意', () => {
  it('每人都有善意记录', () => {
    for (const key of Object.keys(BENEVOLENCES)) {
      const v = benevolenceOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('benevolenceOf 返回副本，未知给 null', () => {
    const key = Object.keys(BENEVOLENCES)[0]
    const v = benevolenceOf(key)!
    v.text = '污染'
    expect(benevolenceOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(benevolenceOf(bad)).toBeNull()
      expect(benevolenceLine(bad)).toBe('')
      expect(benevolenceLevel(bad)).toBe(0)
      expect(isBenevolent(bad)).toBe(false)
    }
  })

  it('benevolenceIds 与表键一致', () => {
    expect(benevolenceIds()).toEqual(Object.keys(BENEVOLENCES))
  })

  it('benevolenceLevel / isBenevolent 一致', () => {
    for (const key of Object.keys(BENEVOLENCES)) expect(benevolenceLevel(key)).toBe(benevolenceOf(key)!.level)
    const hit = Object.keys(BENEVOLENCES).find((k) => benevolenceLevel(k) >= 6)!
    expect(isBenevolent(hit)).toBe(true)
    expect(isBenevolent('nope')).toBe(false)
  })

  it('benevolenceLine 含文字', () => {
    const key = Object.keys(BENEVOLENCES)[0]
    expect(benevolenceLine(key)).toContain(benevolenceOf(key)!.text)
  })
})
