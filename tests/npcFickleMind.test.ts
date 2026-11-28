import { describe, it, expect } from 'vitest'
import { FICKLEMINDS, fickleMindOf, fickleMindLine, fickleMindLevel, isFickleMind, fickleMindIds } from '../shared/social/npcFickleMind'

describe('NPC 三心二意', () => {
  it('每人都有三心二意记录', () => {
    for (const key of Object.keys(FICKLEMINDS)) {
      const v = fickleMindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('fickleMindOf 返回副本，未知给 null', () => {
    const key = Object.keys(FICKLEMINDS)[0]
    const v = fickleMindOf(key)!
    v.text = '污染'
    expect(fickleMindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(fickleMindOf(bad)).toBeNull()
      expect(fickleMindLine(bad)).toBe('')
      expect(fickleMindLevel(bad)).toBe(0)
      expect(isFickleMind(bad)).toBe(false)
    }
  })

  it('fickleMindIds 与表键一致', () => {
    expect(fickleMindIds()).toEqual(Object.keys(FICKLEMINDS))
  })

  it('fickleMindLevel / isFickleMind 一致', () => {
    for (const key of Object.keys(FICKLEMINDS)) expect(fickleMindLevel(key)).toBe(fickleMindOf(key)!.level)
    const hit = Object.keys(FICKLEMINDS).find((k) => fickleMindLevel(k) >= 6)!
    expect(isFickleMind(hit)).toBe(true)
    expect(isFickleMind('nope')).toBe(false)
  })

  it('fickleMindLine 含文字', () => {
    const key = Object.keys(FICKLEMINDS)[0]
    expect(fickleMindLine(key)).toContain(fickleMindOf(key)!.text)
  })
})
