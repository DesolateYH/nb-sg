import { describe, it, expect } from 'vitest'
import { R8D2634, r8d2634Of, r8d2634Line, r8d2634Level, isR8D2634, r8d2634Ids } from '../shared/social/npcR8d2634'

describe('NPC 乐观韧', () => {
  it('每人都有乐观韧记录', () => {
    for (const key of Object.keys(R8D2634)) {
      const v = r8d2634Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2634Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2634)[0]
    const v = r8d2634Of(key)!
    v.text = '污染'
    expect(r8d2634Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2634Of(bad)).toBeNull()
      expect(r8d2634Line(bad)).toBe('')
      expect(r8d2634Level(bad)).toBe(0)
      expect(isR8D2634(bad)).toBe(false)
    }
  })

  it('r8d2634Ids 与表键一致', () => {
    expect(r8d2634Ids()).toEqual(Object.keys(R8D2634))
  })

  it('r8d2634Level / isR8D2634 一致', () => {
    for (const key of Object.keys(R8D2634)) expect(r8d2634Level(key)).toBe(r8d2634Of(key)!.level)
    const hit = Object.keys(R8D2634).find((k) => r8d2634Level(k) >= 4)!
    expect(isR8D2634(hit)).toBe(true)
    expect(isR8D2634('nope')).toBe(false)
  })

  it('r8d2634Line 含文字', () => {
    const key = Object.keys(R8D2634)[0]
    expect(r8d2634Line(key)).toContain(r8d2634Of(key)!.text)
  })
})
