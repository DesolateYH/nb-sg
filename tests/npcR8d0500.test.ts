import { describe, it, expect } from 'vitest'
import { R8D0500, r8d0500Of, r8d0500Line, r8d0500Level, isR8D0500, r8d0500Ids } from '../shared/social/npcR8d0500'

describe('NPC 灵巧气', () => {
  it('每人都有灵巧气记录', () => {
    for (const key of Object.keys(R8D0500)) {
      const v = r8d0500Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0500Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0500)[0]
    const v = r8d0500Of(key)!
    v.text = '污染'
    expect(r8d0500Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0500Of(bad)).toBeNull()
      expect(r8d0500Line(bad)).toBe('')
      expect(r8d0500Level(bad)).toBe(0)
      expect(isR8D0500(bad)).toBe(false)
    }
  })

  it('r8d0500Ids 与表键一致', () => {
    expect(r8d0500Ids()).toEqual(Object.keys(R8D0500))
  })

  it('r8d0500Level / isR8D0500 一致', () => {
    for (const key of Object.keys(R8D0500)) expect(r8d0500Level(key)).toBe(r8d0500Of(key)!.level)
    const hit = Object.keys(R8D0500).find((k) => r8d0500Level(k) >= 5)!
    expect(isR8D0500(hit)).toBe(true)
    expect(isR8D0500('nope')).toBe(false)
  })

  it('r8d0500Line 含文字', () => {
    const key = Object.keys(R8D0500)[0]
    expect(r8d0500Line(key)).toContain(r8d0500Of(key)!.text)
  })
})
