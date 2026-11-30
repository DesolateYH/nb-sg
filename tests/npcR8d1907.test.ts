import { describe, it, expect } from 'vitest'
import { R8D1907, r8d1907Of, r8d1907Line, r8d1907Level, isR8D1907, r8d1907Ids } from '../shared/social/npcR8d1907'

describe('NPC 坚毅怀', () => {
  it('每人都有坚毅怀记录', () => {
    for (const key of Object.keys(R8D1907)) {
      const v = r8d1907Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1907Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1907)[0]
    const v = r8d1907Of(key)!
    v.text = '污染'
    expect(r8d1907Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1907Of(bad)).toBeNull()
      expect(r8d1907Line(bad)).toBe('')
      expect(r8d1907Level(bad)).toBe(0)
      expect(isR8D1907(bad)).toBe(false)
    }
  })

  it('r8d1907Ids 与表键一致', () => {
    expect(r8d1907Ids()).toEqual(Object.keys(R8D1907))
  })

  it('r8d1907Level / isR8D1907 一致', () => {
    for (const key of Object.keys(R8D1907)) expect(r8d1907Level(key)).toBe(r8d1907Of(key)!.level)
    const hit = Object.keys(R8D1907).find((k) => r8d1907Level(k) >= 2)!
    expect(isR8D1907(hit)).toBe(true)
    expect(isR8D1907('nope')).toBe(false)
  })

  it('r8d1907Line 含文字', () => {
    const key = Object.keys(R8D1907)[0]
    expect(r8d1907Line(key)).toContain(r8d1907Of(key)!.text)
  })
})
