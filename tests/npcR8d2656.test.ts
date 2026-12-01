import { describe, it, expect } from 'vitest'
import { R8D2656, r8d2656Of, r8d2656Line, r8d2656Level, isR8D2656, r8d2656Ids } from '../shared/social/npcR8d2656'

describe('NPC 仁厚韧', () => {
  it('每人都有仁厚韧记录', () => {
    for (const key of Object.keys(R8D2656)) {
      const v = r8d2656Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2656Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2656)[0]
    const v = r8d2656Of(key)!
    v.text = '污染'
    expect(r8d2656Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2656Of(bad)).toBeNull()
      expect(r8d2656Line(bad)).toBe('')
      expect(r8d2656Level(bad)).toBe(0)
      expect(isR8D2656(bad)).toBe(false)
    }
  })

  it('r8d2656Ids 与表键一致', () => {
    expect(r8d2656Ids()).toEqual(Object.keys(R8D2656))
  })

  it('r8d2656Level / isR8D2656 一致', () => {
    for (const key of Object.keys(R8D2656)) expect(r8d2656Level(key)).toBe(r8d2656Of(key)!.level)
    const hit = Object.keys(R8D2656).find((k) => r8d2656Level(k) >= 1)!
    expect(isR8D2656(hit)).toBe(true)
    expect(isR8D2656('nope')).toBe(false)
  })

  it('r8d2656Line 含文字', () => {
    const key = Object.keys(R8D2656)[0]
    expect(r8d2656Line(key)).toContain(r8d2656Of(key)!.text)
  })
})
