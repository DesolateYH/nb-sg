import { describe, it, expect } from 'vitest'
import { ASSERTIVENESSES, assertivenessOf, assertivenessLine, assertivenessLevel, isAssertive, assertivenessIds } from '../shared/social/npcAssertiveness'

describe('NPC 果断', () => {
  it('每人都有果断记录', () => {
    for (const key of Object.keys(ASSERTIVENESSES)) {
      const v = assertivenessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('assertivenessOf 返回副本，未知给 null', () => {
    const key = Object.keys(ASSERTIVENESSES)[0]
    const v = assertivenessOf(key)!
    v.text = '污染'
    expect(assertivenessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(assertivenessOf(bad)).toBeNull()
      expect(assertivenessLine(bad)).toBe('')
      expect(assertivenessLevel(bad)).toBe(0)
      expect(isAssertive(bad)).toBe(false)
    }
  })

  it('assertivenessIds 与表键一致', () => {
    expect(assertivenessIds()).toEqual(Object.keys(ASSERTIVENESSES))
  })

  it('assertivenessLevel / isAssertive 一致', () => {
    for (const key of Object.keys(ASSERTIVENESSES)) expect(assertivenessLevel(key)).toBe(assertivenessOf(key)!.level)
    const hit = Object.keys(ASSERTIVENESSES).find((k) => assertivenessLevel(k) >= 7)!
    expect(isAssertive(hit)).toBe(true)
    expect(isAssertive('nope')).toBe(false)
  })

  it('assertivenessLine 含文字', () => {
    const key = Object.keys(ASSERTIVENESSES)[0]
    expect(assertivenessLine(key)).toContain(assertivenessOf(key)!.text)
  })
})
