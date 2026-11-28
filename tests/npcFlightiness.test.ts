import { describe, it, expect } from 'vitest'
import { FLIGHTINESSES, flightinessOf, flightinessLine, flightinessLevel, isFlighty, flightinessIds } from '../shared/social/npcFlightiness'

describe('NPC 轻浮', () => {
  it('每人都有轻浮记录', () => {
    for (const key of Object.keys(FLIGHTINESSES)) {
      const v = flightinessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('flightinessOf 返回副本，未知给 null', () => {
    const key = Object.keys(FLIGHTINESSES)[0]
    const v = flightinessOf(key)!
    v.text = '污染'
    expect(flightinessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(flightinessOf(bad)).toBeNull()
      expect(flightinessLine(bad)).toBe('')
      expect(flightinessLevel(bad)).toBe(0)
      expect(isFlighty(bad)).toBe(false)
    }
  })

  it('flightinessIds 与表键一致', () => {
    expect(flightinessIds()).toEqual(Object.keys(FLIGHTINESSES))
  })

  it('flightinessLevel / isFlighty 一致', () => {
    for (const key of Object.keys(FLIGHTINESSES)) expect(flightinessLevel(key)).toBe(flightinessOf(key)!.level)
    const hit = Object.keys(FLIGHTINESSES).find((k) => flightinessLevel(k) >= 6)!
    expect(isFlighty(hit)).toBe(true)
    expect(isFlighty('nope')).toBe(false)
  })

  it('flightinessLine 含文字', () => {
    const key = Object.keys(FLIGHTINESSES)[0]
    expect(flightinessLine(key)).toContain(flightinessOf(key)!.text)
  })
})
