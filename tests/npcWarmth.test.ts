import { describe, it, expect } from 'vitest'
import { WARMS, warmthOf, warmthLine, warmthLevel, isWarm, warmthIds } from '../shared/social/npcWarmth'

describe('NPC 温暖', () => {
  it('每人都有温暖记录', () => {
    for (const key of Object.keys(WARMS)) {
      const v = warmthOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('warmthOf 返回副本，未知给 null', () => {
    const key = Object.keys(WARMS)[0]
    const v = warmthOf(key)!
    v.text = '污染'
    expect(warmthOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(warmthOf(bad)).toBeNull()
      expect(warmthLine(bad)).toBe('')
      expect(warmthLevel(bad)).toBe(0)
      expect(isWarm(bad)).toBe(false)
    }
  })

  it('warmthIds 与表键一致', () => {
    expect(warmthIds()).toEqual(Object.keys(WARMS))
  })

  it('warmthLevel / isWarm 一致', () => {
    for (const key of Object.keys(WARMS)) expect(warmthLevel(key)).toBe(warmthOf(key)!.level)
    const hit = Object.keys(WARMS).find((k) => warmthLevel(k) >= 7)!
    expect(isWarm(hit)).toBe(true)
    expect(isWarm('nope')).toBe(false)
  })

  it('warmthLine 含文字', () => {
    const key = Object.keys(WARMS)[0]
    expect(warmthLine(key)).toContain(warmthOf(key)!.text)
  })
})
