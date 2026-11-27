import { describe, it, expect } from 'vitest'
import { FRIVOLOUSSES, frivolousOf, frivolousLine, frivolousLevel, isFrivolous, frivolousIds } from '../shared/social/npcFrivolous'

describe('NPC 轻佻', () => {
  it('每人都有轻佻记录', () => {
    for (const key of Object.keys(FRIVOLOUSSES)) {
      const v = frivolousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('frivolousOf 返回副本，未知给 null', () => {
    const key = Object.keys(FRIVOLOUSSES)[0]
    const v = frivolousOf(key)!
    v.text = '污染'
    expect(frivolousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(frivolousOf(bad)).toBeNull()
      expect(frivolousLine(bad)).toBe('')
      expect(frivolousLevel(bad)).toBe(0)
      expect(isFrivolous(bad)).toBe(false)
    }
  })

  it('frivolousIds 与表键一致', () => {
    expect(frivolousIds()).toEqual(Object.keys(FRIVOLOUSSES))
  })

  it('frivolousLevel / isFrivolous 一致', () => {
    for (const key of Object.keys(FRIVOLOUSSES)) expect(frivolousLevel(key)).toBe(frivolousOf(key)!.level)
    const hit = Object.keys(FRIVOLOUSSES).find((k) => frivolousLevel(k) >= 6)!
    expect(isFrivolous(hit)).toBe(true)
    expect(isFrivolous('nope')).toBe(false)
  })

  it('frivolousLine 含文字', () => {
    const key = Object.keys(FRIVOLOUSSES)[0]
    expect(frivolousLine(key)).toContain(frivolousOf(key)!.text)
  })
})
