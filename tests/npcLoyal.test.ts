import { describe, it, expect } from 'vitest'
import { LOYALS, loyalOf, loyalLine, loyalLevel, isLoyal, loyalIds } from '../shared/social/npcLoyal'

describe('NPC 忠诚', () => {
  it('每人都有忠诚记录', () => {
    for (const key of Object.keys(LOYALS)) {
      const v = loyalOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('loyalOf 返回副本，未知给 null', () => {
    const key = Object.keys(LOYALS)[0]
    const v = loyalOf(key)!
    v.text = '污染'
    expect(loyalOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(loyalOf(bad)).toBeNull()
      expect(loyalLine(bad)).toBe('')
      expect(loyalLevel(bad)).toBe(0)
      expect(isLoyal(bad)).toBe(false)
    }
  })

  it('loyalIds 与表键一致', () => {
    expect(loyalIds()).toEqual(Object.keys(LOYALS))
  })

  it('loyalLevel / isLoyal 一致', () => {
    for (const key of Object.keys(LOYALS)) expect(loyalLevel(key)).toBe(loyalOf(key)!.level)
    const hit = Object.keys(LOYALS).find((k) => loyalLevel(k) >= 7)!
    expect(isLoyal(hit)).toBe(true)
    expect(isLoyal('nope')).toBe(false)
  })

  it('loyalLine 含文字', () => {
    const key = Object.keys(LOYALS)[0]
    expect(loyalLine(key)).toContain(loyalOf(key)!.text)
  })
})
