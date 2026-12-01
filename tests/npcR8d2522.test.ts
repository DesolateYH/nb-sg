import { describe, it, expect } from 'vitest'
import { R8D2522, r8d2522Of, r8d2522Line, r8d2522Level, isR8D2522, r8d2522Ids } from '../shared/social/npcR8d2522'

describe('NPC 严谨锐', () => {
  it('每人都有严谨锐记录', () => {
    for (const key of Object.keys(R8D2522)) {
      const v = r8d2522Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2522Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2522)[0]
    const v = r8d2522Of(key)!
    v.text = '污染'
    expect(r8d2522Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2522Of(bad)).toBeNull()
      expect(r8d2522Line(bad)).toBe('')
      expect(r8d2522Level(bad)).toBe(0)
      expect(isR8D2522(bad)).toBe(false)
    }
  })

  it('r8d2522Ids 与表键一致', () => {
    expect(r8d2522Ids()).toEqual(Object.keys(R8D2522))
  })

  it('r8d2522Level / isR8D2522 一致', () => {
    for (const key of Object.keys(R8D2522)) expect(r8d2522Level(key)).toBe(r8d2522Of(key)!.level)
    const hit = Object.keys(R8D2522).find((k) => r8d2522Level(k) >= 2)!
    expect(isR8D2522(hit)).toBe(true)
    expect(isR8D2522('nope')).toBe(false)
  })

  it('r8d2522Line 含文字', () => {
    const key = Object.keys(R8D2522)[0]
    expect(r8d2522Line(key)).toContain(r8d2522Of(key)!.text)
  })
})
