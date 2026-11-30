import { describe, it, expect } from 'vitest'
import { R8D1752, r8d1752Of, r8d1752Line, r8d1752Level, isR8D1752, r8d1752Ids } from '../shared/social/npcR8d1752'

describe('NPC 耿直品', () => {
  it('每人都有耿直品记录', () => {
    for (const key of Object.keys(R8D1752)) {
      const v = r8d1752Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1752Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1752)[0]
    const v = r8d1752Of(key)!
    v.text = '污染'
    expect(r8d1752Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1752Of(bad)).toBeNull()
      expect(r8d1752Line(bad)).toBe('')
      expect(r8d1752Level(bad)).toBe(0)
      expect(isR8D1752(bad)).toBe(false)
    }
  })

  it('r8d1752Ids 与表键一致', () => {
    expect(r8d1752Ids()).toEqual(Object.keys(R8D1752))
  })

  it('r8d1752Level / isR8D1752 一致', () => {
    for (const key of Object.keys(R8D1752)) expect(r8d1752Level(key)).toBe(r8d1752Of(key)!.level)
    const hit = Object.keys(R8D1752).find((k) => r8d1752Level(k) >= 2)!
    expect(isR8D1752(hit)).toBe(true)
    expect(isR8D1752('nope')).toBe(false)
  })

  it('r8d1752Line 含文字', () => {
    const key = Object.keys(R8D1752)[0]
    expect(r8d1752Line(key)).toContain(r8d1752Of(key)!.text)
  })
})
