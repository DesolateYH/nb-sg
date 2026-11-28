import { describe, it, expect } from 'vitest'
import { R8D0202, r8d0202Of, r8d0202Line, r8d0202Level, isR8D0202, r8d0202Ids } from '../shared/social/npcR8d0202'

describe('NPC 睿智性', () => {
  it('每人都有睿智性记录', () => {
    for (const key of Object.keys(R8D0202)) {
      const v = r8d0202Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0202Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0202)[0]
    const v = r8d0202Of(key)!
    v.text = '污染'
    expect(r8d0202Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0202Of(bad)).toBeNull()
      expect(r8d0202Line(bad)).toBe('')
      expect(r8d0202Level(bad)).toBe(0)
      expect(isR8D0202(bad)).toBe(false)
    }
  })

  it('r8d0202Ids 与表键一致', () => {
    expect(r8d0202Ids()).toEqual(Object.keys(R8D0202))
  })

  it('r8d0202Level / isR8D0202 一致', () => {
    for (const key of Object.keys(R8D0202)) expect(r8d0202Level(key)).toBe(r8d0202Of(key)!.level)
    const hit = Object.keys(R8D0202).find((k) => r8d0202Level(k) >= 2)!
    expect(isR8D0202(hit)).toBe(true)
    expect(isR8D0202('nope')).toBe(false)
  })

  it('r8d0202Line 含文字', () => {
    const key = Object.keys(R8D0202)[0]
    expect(r8d0202Line(key)).toContain(r8d0202Of(key)!.text)
  })
})
