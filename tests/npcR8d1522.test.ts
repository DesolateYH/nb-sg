import { describe, it, expect } from 'vitest'
import { R8D1522, r8d1522Of, r8d1522Line, r8d1522Level, isR8D1522, r8d1522Ids } from '../shared/social/npcR8d1522'

describe('NPC 严谨见', () => {
  it('每人都有严谨见记录', () => {
    for (const key of Object.keys(R8D1522)) {
      const v = r8d1522Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1522Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1522)[0]
    const v = r8d1522Of(key)!
    v.text = '污染'
    expect(r8d1522Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1522Of(bad)).toBeNull()
      expect(r8d1522Line(bad)).toBe('')
      expect(r8d1522Level(bad)).toBe(0)
      expect(isR8D1522(bad)).toBe(false)
    }
  })

  it('r8d1522Ids 与表键一致', () => {
    expect(r8d1522Ids()).toEqual(Object.keys(R8D1522))
  })

  it('r8d1522Level / isR8D1522 一致', () => {
    for (const key of Object.keys(R8D1522)) expect(r8d1522Level(key)).toBe(r8d1522Of(key)!.level)
    const hit = Object.keys(R8D1522).find((k) => r8d1522Level(k) >= 2)!
    expect(isR8D1522(hit)).toBe(true)
    expect(isR8D1522('nope')).toBe(false)
  })

  it('r8d1522Line 含文字', () => {
    const key = Object.keys(R8D1522)[0]
    expect(r8d1522Line(key)).toContain(r8d1522Of(key)!.text)
  })
})
