import { describe, it, expect } from 'vitest'
import { R8D2542, r8d2542Of, r8d2542Line, r8d2542Level, isR8D2542, r8d2542Ids } from '../shared/social/npcR8d2542'

describe('NPC 虚心锐', () => {
  it('每人都有虚心锐记录', () => {
    for (const key of Object.keys(R8D2542)) {
      const v = r8d2542Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2542Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2542)[0]
    const v = r8d2542Of(key)!
    v.text = '污染'
    expect(r8d2542Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2542Of(bad)).toBeNull()
      expect(r8d2542Line(bad)).toBe('')
      expect(r8d2542Level(bad)).toBe(0)
      expect(isR8D2542(bad)).toBe(false)
    }
  })

  it('r8d2542Ids 与表键一致', () => {
    expect(r8d2542Ids()).toEqual(Object.keys(R8D2542))
  })

  it('r8d2542Level / isR8D2542 一致', () => {
    for (const key of Object.keys(R8D2542)) expect(r8d2542Level(key)).toBe(r8d2542Of(key)!.level)
    const hit = Object.keys(R8D2542).find((k) => r8d2542Level(k) >= 2)!
    expect(isR8D2542(hit)).toBe(true)
    expect(isR8D2542('nope')).toBe(false)
  })

  it('r8d2542Line 含文字', () => {
    const key = Object.keys(R8D2542)[0]
    expect(r8d2542Line(key)).toContain(r8d2542Of(key)!.text)
  })
})
