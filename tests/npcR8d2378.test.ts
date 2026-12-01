import { describe, it, expect } from 'vitest'
import { R8D2378, r8d2378Of, r8d2378Line, r8d2378Level, isR8D2378, r8d2378Ids } from '../shared/social/npcR8d2378'

describe('NPC 真诚魂', () => {
  it('每人都有真诚魂记录', () => {
    for (const key of Object.keys(R8D2378)) {
      const v = r8d2378Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2378Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2378)[0]
    const v = r8d2378Of(key)!
    v.text = '污染'
    expect(r8d2378Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2378Of(bad)).toBeNull()
      expect(r8d2378Line(bad)).toBe('')
      expect(r8d2378Level(bad)).toBe(0)
      expect(isR8D2378(bad)).toBe(false)
    }
  })

  it('r8d2378Ids 与表键一致', () => {
    expect(r8d2378Ids()).toEqual(Object.keys(R8D2378))
  })

  it('r8d2378Level / isR8D2378 一致', () => {
    for (const key of Object.keys(R8D2378)) expect(r8d2378Level(key)).toBe(r8d2378Of(key)!.level)
    const hit = Object.keys(R8D2378).find((k) => r8d2378Level(k) >= 3)!
    expect(isR8D2378(hit)).toBe(true)
    expect(isR8D2378('nope')).toBe(false)
  })

  it('r8d2378Line 含文字', () => {
    const key = Object.keys(R8D2378)[0]
    expect(r8d2378Line(key)).toContain(r8d2378Of(key)!.text)
  })
})
