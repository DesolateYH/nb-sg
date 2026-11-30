import { describe, it, expect } from 'vitest'
import { R8D1128, r8d1128Of, r8d1128Line, r8d1128Level, isR8D1128, r8d1128Ids } from '../shared/social/npcR8d1128'

describe('NPC 老实情', () => {
  it('每人都有老实情记录', () => {
    for (const key of Object.keys(R8D1128)) {
      const v = r8d1128Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1128Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1128)[0]
    const v = r8d1128Of(key)!
    v.text = '污染'
    expect(r8d1128Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1128Of(bad)).toBeNull()
      expect(r8d1128Line(bad)).toBe('')
      expect(r8d1128Level(bad)).toBe(0)
      expect(isR8D1128(bad)).toBe(false)
    }
  })

  it('r8d1128Ids 与表键一致', () => {
    expect(r8d1128Ids()).toEqual(Object.keys(R8D1128))
  })

  it('r8d1128Level / isR8D1128 一致', () => {
    for (const key of Object.keys(R8D1128)) expect(r8d1128Level(key)).toBe(r8d1128Of(key)!.level)
    const hit = Object.keys(R8D1128).find((k) => r8d1128Level(k) >= 3)!
    expect(isR8D1128(hit)).toBe(true)
    expect(isR8D1128('nope')).toBe(false)
  })

  it('r8d1128Line 含文字', () => {
    const key = Object.keys(R8D1128)[0]
    expect(r8d1128Line(key)).toContain(r8d1128Of(key)!.text)
  })
})
