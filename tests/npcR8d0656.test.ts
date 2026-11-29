import { describe, it, expect } from 'vitest'
import { R8D0656, r8d0656Of, r8d0656Line, r8d0656Level, isR8D0656, r8d0656Ids } from '../shared/social/npcR8d0656'

describe('NPC 仁厚韵', () => {
  it('每人都有仁厚韵记录', () => {
    for (const key of Object.keys(R8D0656)) {
      const v = r8d0656Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0656Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0656)[0]
    const v = r8d0656Of(key)!
    v.text = '污染'
    expect(r8d0656Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0656Of(bad)).toBeNull()
      expect(r8d0656Line(bad)).toBe('')
      expect(r8d0656Level(bad)).toBe(0)
      expect(isR8D0656(bad)).toBe(false)
    }
  })

  it('r8d0656Ids 与表键一致', () => {
    expect(r8d0656Ids()).toEqual(Object.keys(R8D0656))
  })

  it('r8d0656Level / isR8D0656 一致', () => {
    for (const key of Object.keys(R8D0656)) expect(r8d0656Level(key)).toBe(r8d0656Of(key)!.level)
    const hit = Object.keys(R8D0656).find((k) => r8d0656Level(k) >= 1)!
    expect(isR8D0656(hit)).toBe(true)
    expect(isR8D0656('nope')).toBe(false)
  })

  it('r8d0656Line 含文字', () => {
    const key = Object.keys(R8D0656)[0]
    expect(r8d0656Line(key)).toContain(r8d0656Of(key)!.text)
  })
})
