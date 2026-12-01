import { describe, it, expect } from 'vitest'
import { R8D2777, r8d2777Of, r8d2777Line, r8d2777Level, isR8D2777, r8d2777Ids } from '../shared/social/npcR8d2777'

describe('NPC 坦率朗', () => {
  it('每人都有坦率朗记录', () => {
    for (const key of Object.keys(R8D2777)) {
      const v = r8d2777Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2777Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2777)[0]
    const v = r8d2777Of(key)!
    v.text = '污染'
    expect(r8d2777Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2777Of(bad)).toBeNull()
      expect(r8d2777Line(bad)).toBe('')
      expect(r8d2777Level(bad)).toBe(0)
      expect(isR8D2777(bad)).toBe(false)
    }
  })

  it('r8d2777Ids 与表键一致', () => {
    expect(r8d2777Ids()).toEqual(Object.keys(R8D2777))
  })

  it('r8d2777Level / isR8D2777 一致', () => {
    for (const key of Object.keys(R8D2777)) expect(r8d2777Level(key)).toBe(r8d2777Of(key)!.level)
    const hit = Object.keys(R8D2777).find((k) => r8d2777Level(k) >= 2)!
    expect(isR8D2777(hit)).toBe(true)
    expect(isR8D2777('nope')).toBe(false)
  })

  it('r8d2777Line 含文字', () => {
    const key = Object.keys(R8D2777)[0]
    expect(r8d2777Line(key)).toContain(r8d2777Of(key)!.text)
  })
})
