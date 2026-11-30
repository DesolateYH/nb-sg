import { describe, it, expect } from 'vitest'
import { R8D2076, r8d2076Of, r8d2076Line, r8d2076Level, isR8D2076, r8d2076Ids } from '../shared/social/npcR8d2076'

describe('NPC 直率风', () => {
  it('每人都有直率风记录', () => {
    for (const key of Object.keys(R8D2076)) {
      const v = r8d2076Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2076Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2076)[0]
    const v = r8d2076Of(key)!
    v.text = '污染'
    expect(r8d2076Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2076Of(bad)).toBeNull()
      expect(r8d2076Line(bad)).toBe('')
      expect(r8d2076Level(bad)).toBe(0)
      expect(isR8D2076(bad)).toBe(false)
    }
  })

  it('r8d2076Ids 与表键一致', () => {
    expect(r8d2076Ids()).toEqual(Object.keys(R8D2076))
  })

  it('r8d2076Level / isR8D2076 一致', () => {
    for (const key of Object.keys(R8D2076)) expect(r8d2076Level(key)).toBe(r8d2076Of(key)!.level)
    const hit = Object.keys(R8D2076).find((k) => r8d2076Level(k) >= 1)!
    expect(isR8D2076(hit)).toBe(true)
    expect(isR8D2076('nope')).toBe(false)
  })

  it('r8d2076Line 含文字', () => {
    const key = Object.keys(R8D2076)[0]
    expect(r8d2076Line(key)).toContain(r8d2076Of(key)!.text)
  })
})
