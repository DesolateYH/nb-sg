import { describe, it, expect } from 'vitest'
import { MODESTIES, modestyOf, modestyLine, modestyLevel, isModest, modestyIds } from '../shared/social/npcModesty'

describe('NPC 低调', () => {
  it('每人都有低调记录', () => {
    for (const key of Object.keys(MODESTIES)) {
      const v = modestyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('modestyOf 返回副本，未知给 null', () => {
    const key = Object.keys(MODESTIES)[0]
    const v = modestyOf(key)!
    v.text = '污染'
    expect(modestyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(modestyOf(bad)).toBeNull()
      expect(modestyLine(bad)).toBe('')
      expect(modestyLevel(bad)).toBe(0)
      expect(isModest(bad)).toBe(false)
    }
  })

  it('modestyIds 与表键一致', () => {
    expect(modestyIds()).toEqual(Object.keys(MODESTIES))
  })

  it('modestyLevel / isModest 一致', () => {
    for (const key of Object.keys(MODESTIES)) expect(modestyLevel(key)).toBe(modestyOf(key)!.level)
    const hit = Object.keys(MODESTIES).find((k) => modestyLevel(k) >= 6)!
    expect(isModest(hit)).toBe(true)
    expect(isModest('nope')).toBe(false)
  })

  it('modestyLine 含文字', () => {
    const key = Object.keys(MODESTIES)[0]
    expect(modestyLine(key)).toContain(modestyOf(key)!.text)
  })
})
