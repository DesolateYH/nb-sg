import { describe, it, expect } from 'vitest'
import { R8D1165, r8d1165Of, r8d1165Line, r8d1165Level, isR8D1165, r8d1165Ids } from '../shared/social/npcR8d1165'

describe('NPC 自信情', () => {
  it('每人都有自信情记录', () => {
    for (const key of Object.keys(R8D1165)) {
      const v = r8d1165Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1165Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1165)[0]
    const v = r8d1165Of(key)!
    v.text = '污染'
    expect(r8d1165Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1165Of(bad)).toBeNull()
      expect(r8d1165Line(bad)).toBe('')
      expect(r8d1165Level(bad)).toBe(0)
      expect(isR8D1165(bad)).toBe(false)
    }
  })

  it('r8d1165Ids 与表键一致', () => {
    expect(r8d1165Ids()).toEqual(Object.keys(R8D1165))
  })

  it('r8d1165Level / isR8D1165 一致', () => {
    for (const key of Object.keys(R8D1165)) expect(r8d1165Level(key)).toBe(r8d1165Of(key)!.level)
    const hit = Object.keys(R8D1165).find((k) => r8d1165Level(k) >= 5)!
    expect(isR8D1165(hit)).toBe(true)
    expect(isR8D1165('nope')).toBe(false)
  })

  it('r8d1165Line 含文字', () => {
    const key = Object.keys(R8D1165)[0]
    expect(r8d1165Line(key)).toContain(r8d1165Of(key)!.text)
  })
})
