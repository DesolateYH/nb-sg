import { describe, it, expect } from 'vitest'
import { R8D0395, r8d0395Of, r8d0395Line, r8d0395Level, isR8D0395, r8d0395Ids } from '../shared/social/npcR8d0395'

describe('NPC 大方心', () => {
  it('每人都有大方心记录', () => {
    for (const key of Object.keys(R8D0395)) {
      const v = r8d0395Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0395Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0395)[0]
    const v = r8d0395Of(key)!
    v.text = '污染'
    expect(r8d0395Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0395Of(bad)).toBeNull()
      expect(r8d0395Line(bad)).toBe('')
      expect(r8d0395Level(bad)).toBe(0)
      expect(isR8D0395(bad)).toBe(false)
    }
  })

  it('r8d0395Ids 与表键一致', () => {
    expect(r8d0395Ids()).toEqual(Object.keys(R8D0395))
  })

  it('r8d0395Level / isR8D0395 一致', () => {
    for (const key of Object.keys(R8D0395)) expect(r8d0395Level(key)).toBe(r8d0395Of(key)!.level)
    const hit = Object.keys(R8D0395).find((k) => r8d0395Level(k) >= 5)!
    expect(isR8D0395(hit)).toBe(true)
    expect(isR8D0395('nope')).toBe(false)
  })

  it('r8d0395Line 含文字', () => {
    const key = Object.keys(R8D0395)[0]
    expect(r8d0395Line(key)).toContain(r8d0395Of(key)!.text)
  })
})
