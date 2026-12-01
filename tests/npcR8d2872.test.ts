import { describe, it, expect } from 'vitest'
import { R8D2872, r8d2872Of, r8d2872Line, r8d2872Level, isR8D2872, r8d2872Ids } from '../shared/social/npcR8d2872'

describe('NPC 豪爽肃', () => {
  it('每人都有豪爽肃记录', () => {
    for (const key of Object.keys(R8D2872)) {
      const v = r8d2872Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2872Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2872)[0]
    const v = r8d2872Of(key)!
    v.text = '污染'
    expect(r8d2872Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2872Of(bad)).toBeNull()
      expect(r8d2872Line(bad)).toBe('')
      expect(r8d2872Level(bad)).toBe(0)
      expect(isR8D2872(bad)).toBe(false)
    }
  })

  it('r8d2872Ids 与表键一致', () => {
    expect(r8d2872Ids()).toEqual(Object.keys(R8D2872))
  })

  it('r8d2872Level / isR8D2872 一致', () => {
    for (const key of Object.keys(R8D2872)) expect(r8d2872Level(key)).toBe(r8d2872Of(key)!.level)
    const hit = Object.keys(R8D2872).find((k) => r8d2872Level(k) >= 2)!
    expect(isR8D2872(hit)).toBe(true)
    expect(isR8D2872('nope')).toBe(false)
  })

  it('r8d2872Line 含文字', () => {
    const key = Object.keys(R8D2872)[0]
    expect(r8d2872Line(key)).toContain(r8d2872Of(key)!.text)
  })
})
