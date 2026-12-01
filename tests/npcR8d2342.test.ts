import { describe, it, expect } from 'vitest'
import { R8D2342, r8d2342Of, r8d2342Line, r8d2342Level, isR8D2342, r8d2342Ids } from '../shared/social/npcR8d2342'

describe('NPC 虚心魂', () => {
  it('每人都有虚心魂记录', () => {
    for (const key of Object.keys(R8D2342)) {
      const v = r8d2342Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2342Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2342)[0]
    const v = r8d2342Of(key)!
    v.text = '污染'
    expect(r8d2342Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2342Of(bad)).toBeNull()
      expect(r8d2342Line(bad)).toBe('')
      expect(r8d2342Level(bad)).toBe(0)
      expect(isR8D2342(bad)).toBe(false)
    }
  })

  it('r8d2342Ids 与表键一致', () => {
    expect(r8d2342Ids()).toEqual(Object.keys(R8D2342))
  })

  it('r8d2342Level / isR8D2342 一致', () => {
    for (const key of Object.keys(R8D2342)) expect(r8d2342Level(key)).toBe(r8d2342Of(key)!.level)
    const hit = Object.keys(R8D2342).find((k) => r8d2342Level(k) >= 2)!
    expect(isR8D2342(hit)).toBe(true)
    expect(isR8D2342('nope')).toBe(false)
  })

  it('r8d2342Line 含文字', () => {
    const key = Object.keys(R8D2342)[0]
    expect(r8d2342Line(key)).toContain(r8d2342Of(key)!.text)
  })
})
