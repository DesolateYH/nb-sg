import { describe, it, expect } from 'vitest'
import { R8D2165, r8d2165Of, r8d2165Line, r8d2165Level, isR8D2165, r8d2165Ids } from '../shared/social/npcR8d2165'

describe('NPC 自信姿', () => {
  it('每人都有自信姿记录', () => {
    for (const key of Object.keys(R8D2165)) {
      const v = r8d2165Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2165Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2165)[0]
    const v = r8d2165Of(key)!
    v.text = '污染'
    expect(r8d2165Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2165Of(bad)).toBeNull()
      expect(r8d2165Line(bad)).toBe('')
      expect(r8d2165Level(bad)).toBe(0)
      expect(isR8D2165(bad)).toBe(false)
    }
  })

  it('r8d2165Ids 与表键一致', () => {
    expect(r8d2165Ids()).toEqual(Object.keys(R8D2165))
  })

  it('r8d2165Level / isR8D2165 一致', () => {
    for (const key of Object.keys(R8D2165)) expect(r8d2165Level(key)).toBe(r8d2165Of(key)!.level)
    const hit = Object.keys(R8D2165).find((k) => r8d2165Level(k) >= 5)!
    expect(isR8D2165(hit)).toBe(true)
    expect(isR8D2165('nope')).toBe(false)
  })

  it('r8d2165Line 含文字', () => {
    const key = Object.keys(R8D2165)[0]
    expect(r8d2165Line(key)).toContain(r8d2165Of(key)!.text)
  })
})
