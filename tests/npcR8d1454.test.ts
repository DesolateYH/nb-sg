import { describe, it, expect } from 'vitest'
import { R8D1454, r8d1454Of, r8d1454Line, r8d1454Level, isR8D1454, r8d1454Ids } from '../shared/social/npcR8d1454'

describe('NPC 仗义思', () => {
  it('每人都有仗义思记录', () => {
    for (const key of Object.keys(R8D1454)) {
      const v = r8d1454Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1454Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1454)[0]
    const v = r8d1454Of(key)!
    v.text = '污染'
    expect(r8d1454Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1454Of(bad)).toBeNull()
      expect(r8d1454Line(bad)).toBe('')
      expect(r8d1454Level(bad)).toBe(0)
      expect(isR8D1454(bad)).toBe(false)
    }
  })

  it('r8d1454Ids 与表键一致', () => {
    expect(r8d1454Ids()).toEqual(Object.keys(R8D1454))
  })

  it('r8d1454Level / isR8D1454 一致', () => {
    for (const key of Object.keys(R8D1454)) expect(r8d1454Level(key)).toBe(r8d1454Of(key)!.level)
    const hit = Object.keys(R8D1454).find((k) => r8d1454Level(k) >= 4)!
    expect(isR8D1454(hit)).toBe(true)
    expect(isR8D1454('nope')).toBe(false)
  })

  it('r8d1454Line 含文字', () => {
    const key = Object.keys(R8D1454)[0]
    expect(r8d1454Line(key)).toContain(r8d1454Of(key)!.text)
  })
})
