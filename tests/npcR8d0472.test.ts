import { describe, it, expect } from 'vitest'
import { R8D0472, r8d0472Of, r8d0472Line, r8d0472Level, isR8D0472, r8d0472Ids } from '../shared/social/npcR8d0472'

describe('NPC 豪爽气', () => {
  it('每人都有豪爽气记录', () => {
    for (const key of Object.keys(R8D0472)) {
      const v = r8d0472Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0472Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0472)[0]
    const v = r8d0472Of(key)!
    v.text = '污染'
    expect(r8d0472Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0472Of(bad)).toBeNull()
      expect(r8d0472Line(bad)).toBe('')
      expect(r8d0472Level(bad)).toBe(0)
      expect(isR8D0472(bad)).toBe(false)
    }
  })

  it('r8d0472Ids 与表键一致', () => {
    expect(r8d0472Ids()).toEqual(Object.keys(R8D0472))
  })

  it('r8d0472Level / isR8D0472 一致', () => {
    for (const key of Object.keys(R8D0472)) expect(r8d0472Level(key)).toBe(r8d0472Of(key)!.level)
    const hit = Object.keys(R8D0472).find((k) => r8d0472Level(k) >= 2)!
    expect(isR8D0472(hit)).toBe(true)
    expect(isR8D0472('nope')).toBe(false)
  })

  it('r8d0472Line 含文字', () => {
    const key = Object.keys(R8D0472)[0]
    expect(r8d0472Line(key)).toContain(r8d0472Of(key)!.text)
  })
})
