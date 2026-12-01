import { describe, it, expect } from 'vitest'
import { R8D2900, r8d2900Of, r8d2900Line, r8d2900Level, isR8D2900, r8d2900Ids } from '../shared/social/npcR8d2900'

describe('NPC 灵巧肃', () => {
  it('每人都有灵巧肃记录', () => {
    for (const key of Object.keys(R8D2900)) {
      const v = r8d2900Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2900Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2900)[0]
    const v = r8d2900Of(key)!
    v.text = '污染'
    expect(r8d2900Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2900Of(bad)).toBeNull()
      expect(r8d2900Line(bad)).toBe('')
      expect(r8d2900Level(bad)).toBe(0)
      expect(isR8D2900(bad)).toBe(false)
    }
  })

  it('r8d2900Ids 与表键一致', () => {
    expect(r8d2900Ids()).toEqual(Object.keys(R8D2900))
  })

  it('r8d2900Level / isR8D2900 一致', () => {
    for (const key of Object.keys(R8D2900)) expect(r8d2900Level(key)).toBe(r8d2900Of(key)!.level)
    const hit = Object.keys(R8D2900).find((k) => r8d2900Level(k) >= 5)!
    expect(isR8D2900(hit)).toBe(true)
    expect(isR8D2900('nope')).toBe(false)
  })

  it('r8d2900Line 含文字', () => {
    const key = Object.keys(R8D2900)[0]
    expect(r8d2900Line(key)).toContain(r8d2900Of(key)!.text)
  })
})
