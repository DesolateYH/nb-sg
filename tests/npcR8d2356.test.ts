import { describe, it, expect } from 'vitest'
import { R8D2356, r8d2356Of, r8d2356Line, r8d2356Level, isR8D2356, r8d2356Ids } from '../shared/social/npcR8d2356'

describe('NPC 仁厚魂', () => {
  it('每人都有仁厚魂记录', () => {
    for (const key of Object.keys(R8D2356)) {
      const v = r8d2356Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2356Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2356)[0]
    const v = r8d2356Of(key)!
    v.text = '污染'
    expect(r8d2356Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2356Of(bad)).toBeNull()
      expect(r8d2356Line(bad)).toBe('')
      expect(r8d2356Level(bad)).toBe(0)
      expect(isR8D2356(bad)).toBe(false)
    }
  })

  it('r8d2356Ids 与表键一致', () => {
    expect(r8d2356Ids()).toEqual(Object.keys(R8D2356))
  })

  it('r8d2356Level / isR8D2356 一致', () => {
    for (const key of Object.keys(R8D2356)) expect(r8d2356Level(key)).toBe(r8d2356Of(key)!.level)
    const hit = Object.keys(R8D2356).find((k) => r8d2356Level(k) >= 1)!
    expect(isR8D2356(hit)).toBe(true)
    expect(isR8D2356('nope')).toBe(false)
  })

  it('r8d2356Line 含文字', () => {
    const key = Object.keys(R8D2356)[0]
    expect(r8d2356Line(key)).toContain(r8d2356Of(key)!.text)
  })
})
