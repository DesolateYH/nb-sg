import { describe, it, expect } from 'vitest'
import { R8D1656, r8d1656Of, r8d1656Line, r8d1656Level, isR8D1656, r8d1656Ids } from '../shared/social/npcR8d1656'

describe('NPC 仁厚识', () => {
  it('每人都有仁厚识记录', () => {
    for (const key of Object.keys(R8D1656)) {
      const v = r8d1656Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1656Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1656)[0]
    const v = r8d1656Of(key)!
    v.text = '污染'
    expect(r8d1656Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1656Of(bad)).toBeNull()
      expect(r8d1656Line(bad)).toBe('')
      expect(r8d1656Level(bad)).toBe(0)
      expect(isR8D1656(bad)).toBe(false)
    }
  })

  it('r8d1656Ids 与表键一致', () => {
    expect(r8d1656Ids()).toEqual(Object.keys(R8D1656))
  })

  it('r8d1656Level / isR8D1656 一致', () => {
    for (const key of Object.keys(R8D1656)) expect(r8d1656Level(key)).toBe(r8d1656Of(key)!.level)
    const hit = Object.keys(R8D1656).find((k) => r8d1656Level(k) >= 1)!
    expect(isR8D1656(hit)).toBe(true)
    expect(isR8D1656('nope')).toBe(false)
  })

  it('r8d1656Line 含文字', () => {
    const key = Object.keys(R8D1656)[0]
    expect(r8d1656Line(key)).toContain(r8d1656Of(key)!.text)
  })
})
