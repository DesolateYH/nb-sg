import { describe, it, expect } from 'vitest'
import { R8D1600, r8d1600Of, r8d1600Line, r8d1600Level, isR8D1600, r8d1600Ids } from '../shared/social/npcR8d1600'

describe('NPC 灵巧见', () => {
  it('每人都有灵巧见记录', () => {
    for (const key of Object.keys(R8D1600)) {
      const v = r8d1600Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1600Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1600)[0]
    const v = r8d1600Of(key)!
    v.text = '污染'
    expect(r8d1600Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1600Of(bad)).toBeNull()
      expect(r8d1600Line(bad)).toBe('')
      expect(r8d1600Level(bad)).toBe(0)
      expect(isR8D1600(bad)).toBe(false)
    }
  })

  it('r8d1600Ids 与表键一致', () => {
    expect(r8d1600Ids()).toEqual(Object.keys(R8D1600))
  })

  it('r8d1600Level / isR8D1600 一致', () => {
    for (const key of Object.keys(R8D1600)) expect(r8d1600Level(key)).toBe(r8d1600Of(key)!.level)
    const hit = Object.keys(R8D1600).find((k) => r8d1600Level(k) >= 5)!
    expect(isR8D1600(hit)).toBe(true)
    expect(isR8D1600('nope')).toBe(false)
  })

  it('r8d1600Line 含文字', () => {
    const key = Object.keys(R8D1600)[0]
    expect(r8d1600Line(key)).toContain(r8d1600Of(key)!.text)
  })
})
