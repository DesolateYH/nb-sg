import { describe, it, expect } from 'vitest'
import { STEADFASTS, steadfastOf, steadfastLine, steadfastLevel, isSteadfast, steadfastIds } from '../shared/social/npcSteadfast'

describe('NPC 坚定不移', () => {
  it('每人都有坚定不移记录', () => {
    for (const key of Object.keys(STEADFASTS)) {
      const v = steadfastOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('steadfastOf 返回副本，未知给 null', () => {
    const key = Object.keys(STEADFASTS)[0]
    const v = steadfastOf(key)!
    v.text = '污染'
    expect(steadfastOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(steadfastOf(bad)).toBeNull()
      expect(steadfastLine(bad)).toBe('')
      expect(steadfastLevel(bad)).toBe(0)
      expect(isSteadfast(bad)).toBe(false)
    }
  })

  it('steadfastIds 与表键一致', () => {
    expect(steadfastIds()).toEqual(Object.keys(STEADFASTS))
  })

  it('steadfastLevel / isSteadfast 一致', () => {
    for (const key of Object.keys(STEADFASTS)) expect(steadfastLevel(key)).toBe(steadfastOf(key)!.level)
    const hit = Object.keys(STEADFASTS).find((k) => steadfastLevel(k) >= 7)!
    expect(isSteadfast(hit)).toBe(true)
    expect(isSteadfast('nope')).toBe(false)
  })

  it('steadfastLine 含文字', () => {
    const key = Object.keys(STEADFASTS)[0]
    expect(steadfastLine(key)).toContain(steadfastOf(key)!.text)
  })
})
