import { describe, it, expect } from 'vitest'
import { FLIGHTYMINDS, flightyMindOf, flightyMindLine, flightyMindLevel, isFlightyMind, flightyMindIds } from '../shared/social/npcFlightyMind'

describe('NPC 心不在焉', () => {
  it('每人都有心不在焉记录', () => {
    for (const key of Object.keys(FLIGHTYMINDS)) {
      const v = flightyMindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('flightyMindOf 返回副本，未知给 null', () => {
    const key = Object.keys(FLIGHTYMINDS)[0]
    const v = flightyMindOf(key)!
    v.text = '污染'
    expect(flightyMindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(flightyMindOf(bad)).toBeNull()
      expect(flightyMindLine(bad)).toBe('')
      expect(flightyMindLevel(bad)).toBe(0)
      expect(isFlightyMind(bad)).toBe(false)
    }
  })

  it('flightyMindIds 与表键一致', () => {
    expect(flightyMindIds()).toEqual(Object.keys(FLIGHTYMINDS))
  })

  it('flightyMindLevel / isFlightyMind 一致', () => {
    for (const key of Object.keys(FLIGHTYMINDS)) expect(flightyMindLevel(key)).toBe(flightyMindOf(key)!.level)
    const hit = Object.keys(FLIGHTYMINDS).find((k) => flightyMindLevel(k) >= 6)!
    expect(isFlightyMind(hit)).toBe(true)
    expect(isFlightyMind('nope')).toBe(false)
  })

  it('flightyMindLine 含文字', () => {
    const key = Object.keys(FLIGHTYMINDS)[0]
    expect(flightyMindLine(key)).toContain(flightyMindOf(key)!.text)
  })
})
