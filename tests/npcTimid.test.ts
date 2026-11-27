import { describe, it, expect } from 'vitest'
import { TIMIDS, timidOf, timidLine, timidLevel, isTimid, timidIds } from '../shared/social/npcTimid'

describe('NPC 胆小', () => {
  it('每人都有胆小记录', () => {
    for (const key of Object.keys(TIMIDS)) {
      const v = timidOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('timidOf 返回副本，未知给 null', () => {
    const key = Object.keys(TIMIDS)[0]
    const v = timidOf(key)!
    v.text = '污染'
    expect(timidOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(timidOf(bad)).toBeNull()
      expect(timidLine(bad)).toBe('')
      expect(timidLevel(bad)).toBe(0)
      expect(isTimid(bad)).toBe(false)
    }
  })

  it('timidIds 与表键一致', () => {
    expect(timidIds()).toEqual(Object.keys(TIMIDS))
  })

  it('timidLevel / isTimid 一致', () => {
    for (const key of Object.keys(TIMIDS)) expect(timidLevel(key)).toBe(timidOf(key)!.level)
    const hit = Object.keys(TIMIDS).find((k) => timidLevel(k) >= 6)!
    expect(isTimid(hit)).toBe(true)
    expect(isTimid('nope')).toBe(false)
  })

  it('timidLine 含文字', () => {
    const key = Object.keys(TIMIDS)[0]
    expect(timidLine(key)).toContain(timidOf(key)!.text)
  })
})
