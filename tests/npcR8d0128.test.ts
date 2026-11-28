import { describe, it, expect } from 'vitest'
import { R8D0128, r8d0128Of, r8d0128Line, r8d0128Level, isR8D0128, r8d0128Ids } from '../shared/social/npcR8d0128'

describe('NPC 老实感', () => {
  it('每人都有老实感记录', () => {
    for (const key of Object.keys(R8D0128)) {
      const v = r8d0128Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0128Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0128)[0]
    const v = r8d0128Of(key)!
    v.text = '污染'
    expect(r8d0128Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0128Of(bad)).toBeNull()
      expect(r8d0128Line(bad)).toBe('')
      expect(r8d0128Level(bad)).toBe(0)
      expect(isR8D0128(bad)).toBe(false)
    }
  })

  it('r8d0128Ids 与表键一致', () => {
    expect(r8d0128Ids()).toEqual(Object.keys(R8D0128))
  })

  it('r8d0128Level / isR8D0128 一致', () => {
    for (const key of Object.keys(R8D0128)) expect(r8d0128Level(key)).toBe(r8d0128Of(key)!.level)
    const hit = Object.keys(R8D0128).find((k) => r8d0128Level(k) >= 3)!
    expect(isR8D0128(hit)).toBe(true)
    expect(isR8D0128('nope')).toBe(false)
  })

  it('r8d0128Line 含文字', () => {
    const key = Object.keys(R8D0128)[0]
    expect(r8d0128Line(key)).toContain(r8d0128Of(key)!.text)
  })
})
