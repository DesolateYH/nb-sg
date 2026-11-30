import { describe, it, expect } from 'vitest'
import { R8D1356, r8d1356Of, r8d1356Line, r8d1356Level, isR8D1356, r8d1356Ids } from '../shared/social/npcR8d1356'

describe('NPC 仁厚念', () => {
  it('每人都有仁厚念记录', () => {
    for (const key of Object.keys(R8D1356)) {
      const v = r8d1356Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1356Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1356)[0]
    const v = r8d1356Of(key)!
    v.text = '污染'
    expect(r8d1356Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1356Of(bad)).toBeNull()
      expect(r8d1356Line(bad)).toBe('')
      expect(r8d1356Level(bad)).toBe(0)
      expect(isR8D1356(bad)).toBe(false)
    }
  })

  it('r8d1356Ids 与表键一致', () => {
    expect(r8d1356Ids()).toEqual(Object.keys(R8D1356))
  })

  it('r8d1356Level / isR8D1356 一致', () => {
    for (const key of Object.keys(R8D1356)) expect(r8d1356Level(key)).toBe(r8d1356Of(key)!.level)
    const hit = Object.keys(R8D1356).find((k) => r8d1356Level(k) >= 1)!
    expect(isR8D1356(hit)).toBe(true)
    expect(isR8D1356('nope')).toBe(false)
  })

  it('r8d1356Line 含文字', () => {
    const key = Object.keys(R8D1356)[0]
    expect(r8d1356Line(key)).toContain(r8d1356Of(key)!.text)
  })
})
