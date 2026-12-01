import { describe, it, expect } from 'vitest'
import { R8D2752, r8d2752Of, r8d2752Line, r8d2752Level, isR8D2752, r8d2752Ids } from '../shared/social/npcR8d2752'

describe('NPC 耿直朗', () => {
  it('每人都有耿直朗记录', () => {
    for (const key of Object.keys(R8D2752)) {
      const v = r8d2752Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2752Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2752)[0]
    const v = r8d2752Of(key)!
    v.text = '污染'
    expect(r8d2752Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2752Of(bad)).toBeNull()
      expect(r8d2752Line(bad)).toBe('')
      expect(r8d2752Level(bad)).toBe(0)
      expect(isR8D2752(bad)).toBe(false)
    }
  })

  it('r8d2752Ids 与表键一致', () => {
    expect(r8d2752Ids()).toEqual(Object.keys(R8D2752))
  })

  it('r8d2752Level / isR8D2752 一致', () => {
    for (const key of Object.keys(R8D2752)) expect(r8d2752Level(key)).toBe(r8d2752Of(key)!.level)
    const hit = Object.keys(R8D2752).find((k) => r8d2752Level(k) >= 2)!
    expect(isR8D2752(hit)).toBe(true)
    expect(isR8D2752('nope')).toBe(false)
  })

  it('r8d2752Line 含文字', () => {
    const key = Object.keys(R8D2752)[0]
    expect(r8d2752Line(key)).toContain(r8d2752Of(key)!.text)
  })
})
