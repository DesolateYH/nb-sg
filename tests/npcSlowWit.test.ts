import { describe, it, expect } from 'vitest'
import { SLOWWITS, slowwitOf, slowwitLine, slowwitLevel, isSlowWitted, slowwitIds } from '../shared/social/npcSlowWit'

describe('NPC 迟钝', () => {
  it('每人都有迟钝记录', () => {
    for (const key of Object.keys(SLOWWITS)) {
      const v = slowwitOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('slowwitOf 返回副本，未知给 null', () => {
    const key = Object.keys(SLOWWITS)[0]
    const v = slowwitOf(key)!
    v.text = '污染'
    expect(slowwitOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(slowwitOf(bad)).toBeNull()
      expect(slowwitLine(bad)).toBe('')
      expect(slowwitLevel(bad)).toBe(0)
      expect(isSlowWitted(bad)).toBe(false)
    }
  })

  it('slowwitIds 与表键一致', () => {
    expect(slowwitIds()).toEqual(Object.keys(SLOWWITS))
  })

  it('slowwitLevel / isSlowWitted 一致', () => {
    for (const key of Object.keys(SLOWWITS)) expect(slowwitLevel(key)).toBe(slowwitOf(key)!.level)
    const hit = Object.keys(SLOWWITS).find((k) => slowwitLevel(k) >= 6)!
    expect(isSlowWitted(hit)).toBe(true)
    expect(isSlowWitted('nope')).toBe(false)
  })

  it('slowwitLine 含文字', () => {
    const key = Object.keys(SLOWWITS)[0]
    expect(slowwitLine(key)).toContain(slowwitOf(key)!.text)
  })
})
