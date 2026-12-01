import { describe, it, expect } from 'vitest'
import { R8D2593, r8d2593Of, r8d2593Line, r8d2593Level, isR8D2593, r8d2593Ids } from '../shared/social/npcR8d2593'

describe('NPC 无私锐', () => {
  it('每人都有无私锐记录', () => {
    for (const key of Object.keys(R8D2593)) {
      const v = r8d2593Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2593Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2593)[0]
    const v = r8d2593Of(key)!
    v.text = '污染'
    expect(r8d2593Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2593Of(bad)).toBeNull()
      expect(r8d2593Line(bad)).toBe('')
      expect(r8d2593Level(bad)).toBe(0)
      expect(isR8D2593(bad)).toBe(false)
    }
  })

  it('r8d2593Ids 与表键一致', () => {
    expect(r8d2593Ids()).toEqual(Object.keys(R8D2593))
  })

  it('r8d2593Level / isR8D2593 一致', () => {
    for (const key of Object.keys(R8D2593)) expect(r8d2593Level(key)).toBe(r8d2593Of(key)!.level)
    const hit = Object.keys(R8D2593).find((k) => r8d2593Level(k) >= 3)!
    expect(isR8D2593(hit)).toBe(true)
    expect(isR8D2593('nope')).toBe(false)
  })

  it('r8d2593Line 含文字', () => {
    const key = Object.keys(R8D2593)[0]
    expect(r8d2593Line(key)).toContain(r8d2593Of(key)!.text)
  })
})
