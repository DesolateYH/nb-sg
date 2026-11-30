import { describe, it, expect } from 'vitest'
import { R8D1342, r8d1342Of, r8d1342Line, r8d1342Level, isR8D1342, r8d1342Ids } from '../shared/social/npcR8d1342'

describe('NPC 虚心念', () => {
  it('每人都有虚心念记录', () => {
    for (const key of Object.keys(R8D1342)) {
      const v = r8d1342Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1342Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1342)[0]
    const v = r8d1342Of(key)!
    v.text = '污染'
    expect(r8d1342Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1342Of(bad)).toBeNull()
      expect(r8d1342Line(bad)).toBe('')
      expect(r8d1342Level(bad)).toBe(0)
      expect(isR8D1342(bad)).toBe(false)
    }
  })

  it('r8d1342Ids 与表键一致', () => {
    expect(r8d1342Ids()).toEqual(Object.keys(R8D1342))
  })

  it('r8d1342Level / isR8D1342 一致', () => {
    for (const key of Object.keys(R8D1342)) expect(r8d1342Level(key)).toBe(r8d1342Of(key)!.level)
    const hit = Object.keys(R8D1342).find((k) => r8d1342Level(k) >= 2)!
    expect(isR8D1342(hit)).toBe(true)
    expect(isR8D1342('nope')).toBe(false)
  })

  it('r8d1342Line 含文字', () => {
    const key = Object.keys(R8D1342)[0]
    expect(r8d1342Line(key)).toContain(r8d1342Of(key)!.text)
  })
})
