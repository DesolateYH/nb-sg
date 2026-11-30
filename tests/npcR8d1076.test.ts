import { describe, it, expect } from 'vitest'
import { R8D1076, r8d1076Of, r8d1076Line, r8d1076Level, isR8D1076, r8d1076Ids } from '../shared/social/npcR8d1076'

describe('NPC 直率志', () => {
  it('每人都有直率志记录', () => {
    for (const key of Object.keys(R8D1076)) {
      const v = r8d1076Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1076Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1076)[0]
    const v = r8d1076Of(key)!
    v.text = '污染'
    expect(r8d1076Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1076Of(bad)).toBeNull()
      expect(r8d1076Line(bad)).toBe('')
      expect(r8d1076Level(bad)).toBe(0)
      expect(isR8D1076(bad)).toBe(false)
    }
  })

  it('r8d1076Ids 与表键一致', () => {
    expect(r8d1076Ids()).toEqual(Object.keys(R8D1076))
  })

  it('r8d1076Level / isR8D1076 一致', () => {
    for (const key of Object.keys(R8D1076)) expect(r8d1076Level(key)).toBe(r8d1076Of(key)!.level)
    const hit = Object.keys(R8D1076).find((k) => r8d1076Level(k) >= 1)!
    expect(isR8D1076(hit)).toBe(true)
    expect(isR8D1076('nope')).toBe(false)
  })

  it('r8d1076Line 含文字', () => {
    const key = Object.keys(R8D1076)[0]
    expect(r8d1076Line(key)).toContain(r8d1076Of(key)!.text)
  })
})
