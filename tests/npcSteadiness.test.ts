import { describe, it, expect } from 'vitest'
import { STEADINESSES, steadinessOf, steadinessLine, steadinessLevel, isSteady, steadinessIds } from '../shared/social/npcSteadiness'

describe('NPC 沉稳', () => {
  it('每人都有沉稳记录', () => {
    for (const key of Object.keys(STEADINESSES)) {
      const v = steadinessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('steadinessOf 返回副本，未知给 null', () => {
    const key = Object.keys(STEADINESSES)[0]
    const v = steadinessOf(key)!
    v.text = '污染'
    expect(steadinessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(steadinessOf(bad)).toBeNull()
      expect(steadinessLine(bad)).toBe('')
      expect(steadinessLevel(bad)).toBe(0)
      expect(isSteady(bad)).toBe(false)
    }
  })

  it('steadinessIds 与表键一致', () => {
    expect(steadinessIds()).toEqual(Object.keys(STEADINESSES))
  })

  it('steadinessLevel / isSteady 一致', () => {
    for (const key of Object.keys(STEADINESSES)) expect(steadinessLevel(key)).toBe(steadinessOf(key)!.level)
    const hit = Object.keys(STEADINESSES).find((k) => steadinessLevel(k) >= 7)!
    expect(isSteady(hit)).toBe(true)
    expect(isSteady('nope')).toBe(false)
  })

  it('steadinessLine 含文字', () => {
    const key = Object.keys(STEADINESSES)[0]
    expect(steadinessLine(key)).toContain(steadinessOf(key)!.text)
  })
})
