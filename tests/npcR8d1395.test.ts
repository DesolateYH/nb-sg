import { describe, it, expect } from 'vitest'
import { R8D1395, r8d1395Of, r8d1395Line, r8d1395Level, isR8D1395, r8d1395Ids } from '../shared/social/npcR8d1395'

describe('NPC 大方念', () => {
  it('每人都有大方念记录', () => {
    for (const key of Object.keys(R8D1395)) {
      const v = r8d1395Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1395Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1395)[0]
    const v = r8d1395Of(key)!
    v.text = '污染'
    expect(r8d1395Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1395Of(bad)).toBeNull()
      expect(r8d1395Line(bad)).toBe('')
      expect(r8d1395Level(bad)).toBe(0)
      expect(isR8D1395(bad)).toBe(false)
    }
  })

  it('r8d1395Ids 与表键一致', () => {
    expect(r8d1395Ids()).toEqual(Object.keys(R8D1395))
  })

  it('r8d1395Level / isR8D1395 一致', () => {
    for (const key of Object.keys(R8D1395)) expect(r8d1395Level(key)).toBe(r8d1395Of(key)!.level)
    const hit = Object.keys(R8D1395).find((k) => r8d1395Level(k) >= 5)!
    expect(isR8D1395(hit)).toBe(true)
    expect(isR8D1395('nope')).toBe(false)
  })

  it('r8d1395Line 含文字', () => {
    const key = Object.keys(R8D1395)[0]
    expect(r8d1395Line(key)).toContain(r8d1395Of(key)!.text)
  })
})
