import { describe, it, expect } from 'vitest'
import { R8D0454, r8d0454Of, r8d0454Line, r8d0454Level, isR8D0454, r8d0454Ids } from '../shared/social/npcR8d0454'

describe('NPC 仗义气', () => {
  it('每人都有仗义气记录', () => {
    for (const key of Object.keys(R8D0454)) {
      const v = r8d0454Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0454Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0454)[0]
    const v = r8d0454Of(key)!
    v.text = '污染'
    expect(r8d0454Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0454Of(bad)).toBeNull()
      expect(r8d0454Line(bad)).toBe('')
      expect(r8d0454Level(bad)).toBe(0)
      expect(isR8D0454(bad)).toBe(false)
    }
  })

  it('r8d0454Ids 与表键一致', () => {
    expect(r8d0454Ids()).toEqual(Object.keys(R8D0454))
  })

  it('r8d0454Level / isR8D0454 一致', () => {
    for (const key of Object.keys(R8D0454)) expect(r8d0454Level(key)).toBe(r8d0454Of(key)!.level)
    const hit = Object.keys(R8D0454).find((k) => r8d0454Level(k) >= 4)!
    expect(isR8D0454(hit)).toBe(true)
    expect(isR8D0454('nope')).toBe(false)
  })

  it('r8d0454Line 含文字', () => {
    const key = Object.keys(R8D0454)[0]
    expect(r8d0454Line(key)).toContain(r8d0454Of(key)!.text)
  })
})
