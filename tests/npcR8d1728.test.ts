import { describe, it, expect } from 'vitest'
import { R8D1728, r8d1728Of, r8d1728Line, r8d1728Level, isR8D1728, r8d1728Ids } from '../shared/social/npcR8d1728'

describe('NPC 老实品', () => {
  it('每人都有老实品记录', () => {
    for (const key of Object.keys(R8D1728)) {
      const v = r8d1728Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1728Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1728)[0]
    const v = r8d1728Of(key)!
    v.text = '污染'
    expect(r8d1728Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1728Of(bad)).toBeNull()
      expect(r8d1728Line(bad)).toBe('')
      expect(r8d1728Level(bad)).toBe(0)
      expect(isR8D1728(bad)).toBe(false)
    }
  })

  it('r8d1728Ids 与表键一致', () => {
    expect(r8d1728Ids()).toEqual(Object.keys(R8D1728))
  })

  it('r8d1728Level / isR8D1728 一致', () => {
    for (const key of Object.keys(R8D1728)) expect(r8d1728Level(key)).toBe(r8d1728Of(key)!.level)
    const hit = Object.keys(R8D1728).find((k) => r8d1728Level(k) >= 3)!
    expect(isR8D1728(hit)).toBe(true)
    expect(isR8D1728('nope')).toBe(false)
  })

  it('r8d1728Line 含文字', () => {
    const key = Object.keys(R8D1728)[0]
    expect(r8d1728Line(key)).toContain(r8d1728Of(key)!.text)
  })
})
