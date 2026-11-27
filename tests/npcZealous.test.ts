import { describe, it, expect } from 'vitest'
import { ZEALOUSSES, zealousOf, zealousLine, zealousLevel, isZealous, zealousIds } from '../shared/social/npcZealous'

describe('NPC 热忱', () => {
  it('每人都有热忱记录', () => {
    for (const key of Object.keys(ZEALOUSSES)) {
      const v = zealousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('zealousOf 返回副本，未知给 null', () => {
    const key = Object.keys(ZEALOUSSES)[0]
    const v = zealousOf(key)!
    v.text = '污染'
    expect(zealousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(zealousOf(bad)).toBeNull()
      expect(zealousLine(bad)).toBe('')
      expect(zealousLevel(bad)).toBe(0)
      expect(isZealous(bad)).toBe(false)
    }
  })

  it('zealousIds 与表键一致', () => {
    expect(zealousIds()).toEqual(Object.keys(ZEALOUSSES))
  })

  it('zealousLevel / isZealous 一致', () => {
    for (const key of Object.keys(ZEALOUSSES)) expect(zealousLevel(key)).toBe(zealousOf(key)!.level)
    const hit = Object.keys(ZEALOUSSES).find((k) => zealousLevel(k) >= 7)!
    expect(isZealous(hit)).toBe(true)
    expect(isZealous('nope')).toBe(false)
  })

  it('zealousLine 含文字', () => {
    const key = Object.keys(ZEALOUSSES)[0]
    expect(zealousLine(key)).toContain(zealousOf(key)!.text)
  })
})
