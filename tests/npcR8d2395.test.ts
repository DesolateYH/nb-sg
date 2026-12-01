import { describe, it, expect } from 'vitest'
import { R8D2395, r8d2395Of, r8d2395Line, r8d2395Level, isR8D2395, r8d2395Ids } from '../shared/social/npcR8d2395'

describe('NPC 大方魂', () => {
  it('每人都有大方魂记录', () => {
    for (const key of Object.keys(R8D2395)) {
      const v = r8d2395Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2395Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2395)[0]
    const v = r8d2395Of(key)!
    v.text = '污染'
    expect(r8d2395Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2395Of(bad)).toBeNull()
      expect(r8d2395Line(bad)).toBe('')
      expect(r8d2395Level(bad)).toBe(0)
      expect(isR8D2395(bad)).toBe(false)
    }
  })

  it('r8d2395Ids 与表键一致', () => {
    expect(r8d2395Ids()).toEqual(Object.keys(R8D2395))
  })

  it('r8d2395Level / isR8D2395 一致', () => {
    for (const key of Object.keys(R8D2395)) expect(r8d2395Level(key)).toBe(r8d2395Of(key)!.level)
    const hit = Object.keys(R8D2395).find((k) => r8d2395Level(k) >= 5)!
    expect(isR8D2395(hit)).toBe(true)
    expect(isR8D2395('nope')).toBe(false)
  })

  it('r8d2395Line 含文字', () => {
    const key = Object.keys(R8D2395)[0]
    expect(r8d2395Line(key)).toContain(r8d2395Of(key)!.text)
  })
})
