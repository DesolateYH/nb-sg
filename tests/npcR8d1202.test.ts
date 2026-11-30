import { describe, it, expect } from 'vitest'
import { R8D1202, r8d1202Of, r8d1202Line, r8d1202Level, isR8D1202, r8d1202Ids } from '../shared/social/npcR8d1202'

describe('NPC 睿智意', () => {
  it('每人都有睿智意记录', () => {
    for (const key of Object.keys(R8D1202)) {
      const v = r8d1202Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1202Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1202)[0]
    const v = r8d1202Of(key)!
    v.text = '污染'
    expect(r8d1202Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1202Of(bad)).toBeNull()
      expect(r8d1202Line(bad)).toBe('')
      expect(r8d1202Level(bad)).toBe(0)
      expect(isR8D1202(bad)).toBe(false)
    }
  })

  it('r8d1202Ids 与表键一致', () => {
    expect(r8d1202Ids()).toEqual(Object.keys(R8D1202))
  })

  it('r8d1202Level / isR8D1202 一致', () => {
    for (const key of Object.keys(R8D1202)) expect(r8d1202Level(key)).toBe(r8d1202Of(key)!.level)
    const hit = Object.keys(R8D1202).find((k) => r8d1202Level(k) >= 2)!
    expect(isR8D1202(hit)).toBe(true)
    expect(isR8D1202('nope')).toBe(false)
  })

  it('r8d1202Line 含文字', () => {
    const key = Object.keys(R8D1202)[0]
    expect(r8d1202Line(key)).toContain(r8d1202Of(key)!.text)
  })
})
