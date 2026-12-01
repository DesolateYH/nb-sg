import { describe, it, expect } from 'vitest'
import { R8D2458, r8d2458Of, r8d2458Line, r8d2458Level, isR8D2458, r8d2458Ids } from '../shared/social/npcR8d2458'

describe('NPC 善良魄', () => {
  it('每人都有善良魄记录', () => {
    for (const key of Object.keys(R8D2458)) {
      const v = r8d2458Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2458Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2458)[0]
    const v = r8d2458Of(key)!
    v.text = '污染'
    expect(r8d2458Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2458Of(bad)).toBeNull()
      expect(r8d2458Line(bad)).toBe('')
      expect(r8d2458Level(bad)).toBe(0)
      expect(isR8D2458(bad)).toBe(false)
    }
  })

  it('r8d2458Ids 与表键一致', () => {
    expect(r8d2458Ids()).toEqual(Object.keys(R8D2458))
  })

  it('r8d2458Level / isR8D2458 一致', () => {
    for (const key of Object.keys(R8D2458)) expect(r8d2458Level(key)).toBe(r8d2458Of(key)!.level)
    const hit = Object.keys(R8D2458).find((k) => r8d2458Level(k) >= 3)!
    expect(isR8D2458(hit)).toBe(true)
    expect(isR8D2458('nope')).toBe(false)
  })

  it('r8d2458Line 含文字', () => {
    const key = Object.keys(R8D2458)[0]
    expect(r8d2458Line(key)).toContain(r8d2458Of(key)!.text)
  })
})
