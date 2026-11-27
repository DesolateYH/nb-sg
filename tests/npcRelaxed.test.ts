import { describe, it, expect } from 'vitest'
import { RELAXEDS, relaxedOf, relaxedLine, relaxedLevel, isRelaxed, relaxedIds } from '../shared/social/npcRelaxed'

describe('NPC 松弛', () => {
  it('每人都有松弛记录', () => {
    for (const key of Object.keys(RELAXEDS)) {
      const v = relaxedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('relaxedOf 返回副本，未知给 null', () => {
    const key = Object.keys(RELAXEDS)[0]
    const v = relaxedOf(key)!
    v.text = '污染'
    expect(relaxedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(relaxedOf(bad)).toBeNull()
      expect(relaxedLine(bad)).toBe('')
      expect(relaxedLevel(bad)).toBe(0)
      expect(isRelaxed(bad)).toBe(false)
    }
  })

  it('relaxedIds 与表键一致', () => {
    expect(relaxedIds()).toEqual(Object.keys(RELAXEDS))
  })

  it('relaxedLevel / isRelaxed 一致', () => {
    for (const key of Object.keys(RELAXEDS)) expect(relaxedLevel(key)).toBe(relaxedOf(key)!.level)
    const hit = Object.keys(RELAXEDS).find((k) => relaxedLevel(k) >= 6)!
    expect(isRelaxed(hit)).toBe(true)
    expect(isRelaxed('nope')).toBe(false)
  })

  it('relaxedLine 含文字', () => {
    const key = Object.keys(RELAXEDS)[0]
    expect(relaxedLine(key)).toContain(relaxedOf(key)!.text)
  })
})
