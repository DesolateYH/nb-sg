import { describe, it, expect } from 'vitest'
import { R8D1897, r8d1897Of, r8d1897Line, r8d1897Level, isR8D1897, r8d1897Ids } from '../shared/social/npcR8d1897'

describe('NPC 恒心格', () => {
  it('每人都有恒心格记录', () => {
    for (const key of Object.keys(R8D1897)) {
      const v = r8d1897Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1897Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1897)[0]
    const v = r8d1897Of(key)!
    v.text = '污染'
    expect(r8d1897Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1897Of(bad)).toBeNull()
      expect(r8d1897Line(bad)).toBe('')
      expect(r8d1897Level(bad)).toBe(0)
      expect(isR8D1897(bad)).toBe(false)
    }
  })

  it('r8d1897Ids 与表键一致', () => {
    expect(r8d1897Ids()).toEqual(Object.keys(R8D1897))
  })

  it('r8d1897Level / isR8D1897 一致', () => {
    for (const key of Object.keys(R8D1897)) expect(r8d1897Level(key)).toBe(r8d1897Of(key)!.level)
    const hit = Object.keys(R8D1897).find((k) => r8d1897Level(k) >= 2)!
    expect(isR8D1897(hit)).toBe(true)
    expect(isR8D1897('nope')).toBe(false)
  })

  it('r8d1897Line 含文字', () => {
    const key = Object.keys(R8D1897)[0]
    expect(r8d1897Line(key)).toContain(r8d1897Of(key)!.text)
  })
})
