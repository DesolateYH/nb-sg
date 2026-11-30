import { describe, it, expect } from 'vitest'
import { R8D1634, r8d1634Of, r8d1634Line, r8d1634Level, isR8D1634, r8d1634Ids } from '../shared/social/npcR8d1634'

describe('NPC 乐观识', () => {
  it('每人都有乐观识记录', () => {
    for (const key of Object.keys(R8D1634)) {
      const v = r8d1634Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1634Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1634)[0]
    const v = r8d1634Of(key)!
    v.text = '污染'
    expect(r8d1634Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1634Of(bad)).toBeNull()
      expect(r8d1634Line(bad)).toBe('')
      expect(r8d1634Level(bad)).toBe(0)
      expect(isR8D1634(bad)).toBe(false)
    }
  })

  it('r8d1634Ids 与表键一致', () => {
    expect(r8d1634Ids()).toEqual(Object.keys(R8D1634))
  })

  it('r8d1634Level / isR8D1634 一致', () => {
    for (const key of Object.keys(R8D1634)) expect(r8d1634Level(key)).toBe(r8d1634Of(key)!.level)
    const hit = Object.keys(R8D1634).find((k) => r8d1634Level(k) >= 4)!
    expect(isR8D1634(hit)).toBe(true)
    expect(isR8D1634('nope')).toBe(false)
  })

  it('r8d1634Line 含文字', () => {
    const key = Object.keys(R8D1634)[0]
    expect(r8d1634Line(key)).toContain(r8d1634Of(key)!.text)
  })
})
