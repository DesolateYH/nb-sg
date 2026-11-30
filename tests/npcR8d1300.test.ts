import { describe, it, expect } from 'vitest'
import { R8D1300, r8d1300Of, r8d1300Line, r8d1300Level, isR8D1300, r8d1300Ids } from '../shared/social/npcR8d1300'

describe('NPC 灵巧意', () => {
  it('每人都有灵巧意记录', () => {
    for (const key of Object.keys(R8D1300)) {
      const v = r8d1300Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1300Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1300)[0]
    const v = r8d1300Of(key)!
    v.text = '污染'
    expect(r8d1300Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1300Of(bad)).toBeNull()
      expect(r8d1300Line(bad)).toBe('')
      expect(r8d1300Level(bad)).toBe(0)
      expect(isR8D1300(bad)).toBe(false)
    }
  })

  it('r8d1300Ids 与表键一致', () => {
    expect(r8d1300Ids()).toEqual(Object.keys(R8D1300))
  })

  it('r8d1300Level / isR8D1300 一致', () => {
    for (const key of Object.keys(R8D1300)) expect(r8d1300Level(key)).toBe(r8d1300Of(key)!.level)
    const hit = Object.keys(R8D1300).find((k) => r8d1300Level(k) >= 5)!
    expect(isR8D1300(hit)).toBe(true)
    expect(isR8D1300('nope')).toBe(false)
  })

  it('r8d1300Line 含文字', () => {
    const key = Object.keys(R8D1300)[0]
    expect(r8d1300Line(key)).toContain(r8d1300Of(key)!.text)
  })
})
