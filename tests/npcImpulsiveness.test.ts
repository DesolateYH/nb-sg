import { describe, it, expect } from 'vitest'
import { IMPULSIVENESSES, impulsivenessOf, impulsivenessLine, impulsivenessLevel, isImpulsive, impulsivenessIds } from '../shared/social/npcImpulsiveness'

describe('NPC 冲动', () => {
  it('每人都有冲动记录', () => {
    for (const key of Object.keys(IMPULSIVENESSES)) {
      const v = impulsivenessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('impulsivenessOf 返回副本，未知给 null', () => {
    const key = Object.keys(IMPULSIVENESSES)[0]
    const v = impulsivenessOf(key)!
    v.text = '污染'
    expect(impulsivenessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(impulsivenessOf(bad)).toBeNull()
      expect(impulsivenessLine(bad)).toBe('')
      expect(impulsivenessLevel(bad)).toBe(0)
      expect(isImpulsive(bad)).toBe(false)
    }
  })

  it('impulsivenessIds 与表键一致', () => {
    expect(impulsivenessIds()).toEqual(Object.keys(IMPULSIVENESSES))
  })

  it('impulsivenessLevel / isImpulsive 一致', () => {
    for (const key of Object.keys(IMPULSIVENESSES)) expect(impulsivenessLevel(key)).toBe(impulsivenessOf(key)!.level)
    const hit = Object.keys(IMPULSIVENESSES).find((k) => impulsivenessLevel(k) >= 6)!
    expect(isImpulsive(hit)).toBe(true)
    expect(isImpulsive('nope')).toBe(false)
  })

  it('impulsivenessLine 含文字', () => {
    const key = Object.keys(IMPULSIVENESSES)[0]
    expect(impulsivenessLine(key)).toContain(impulsivenessOf(key)!.text)
  })
})
