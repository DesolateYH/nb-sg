import { describe, it, expect } from 'vitest'
import { TIMOROUSSES, timorousOf, timorousLine, timorousLevel, isTimorous, timorousIds } from '../shared/social/npcTimorous'

describe('NPC 畏缩', () => {
  it('每人都有畏缩记录', () => {
    for (const key of Object.keys(TIMOROUSSES)) {
      const v = timorousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('timorousOf 返回副本，未知给 null', () => {
    const key = Object.keys(TIMOROUSSES)[0]
    const v = timorousOf(key)!
    v.text = '污染'
    expect(timorousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(timorousOf(bad)).toBeNull()
      expect(timorousLine(bad)).toBe('')
      expect(timorousLevel(bad)).toBe(0)
      expect(isTimorous(bad)).toBe(false)
    }
  })

  it('timorousIds 与表键一致', () => {
    expect(timorousIds()).toEqual(Object.keys(TIMOROUSSES))
  })

  it('timorousLevel / isTimorous 一致', () => {
    for (const key of Object.keys(TIMOROUSSES)) expect(timorousLevel(key)).toBe(timorousOf(key)!.level)
    const hit = Object.keys(TIMOROUSSES).find((k) => timorousLevel(k) >= 6)!
    expect(isTimorous(hit)).toBe(true)
    expect(isTimorous('nope')).toBe(false)
  })

  it('timorousLine 含文字', () => {
    const key = Object.keys(TIMOROUSSES)[0]
    expect(timorousLine(key)).toContain(timorousOf(key)!.text)
  })
})
