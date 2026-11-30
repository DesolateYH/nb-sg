import { describe, it, expect } from 'vitest'
import { R8D1458, r8d1458Of, r8d1458Line, r8d1458Level, isR8D1458, r8d1458Ids } from '../shared/social/npcR8d1458'

describe('NPC 善良思', () => {
  it('每人都有善良思记录', () => {
    for (const key of Object.keys(R8D1458)) {
      const v = r8d1458Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1458Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1458)[0]
    const v = r8d1458Of(key)!
    v.text = '污染'
    expect(r8d1458Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1458Of(bad)).toBeNull()
      expect(r8d1458Line(bad)).toBe('')
      expect(r8d1458Level(bad)).toBe(0)
      expect(isR8D1458(bad)).toBe(false)
    }
  })

  it('r8d1458Ids 与表键一致', () => {
    expect(r8d1458Ids()).toEqual(Object.keys(R8D1458))
  })

  it('r8d1458Level / isR8D1458 一致', () => {
    for (const key of Object.keys(R8D1458)) expect(r8d1458Level(key)).toBe(r8d1458Of(key)!.level)
    const hit = Object.keys(R8D1458).find((k) => r8d1458Level(k) >= 3)!
    expect(isR8D1458(hit)).toBe(true)
    expect(isR8D1458('nope')).toBe(false)
  })

  it('r8d1458Line 含文字', () => {
    const key = Object.keys(R8D1458)[0]
    expect(r8d1458Line(key)).toContain(r8d1458Of(key)!.text)
  })
})
