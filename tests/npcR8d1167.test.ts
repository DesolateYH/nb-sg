import { describe, it, expect } from 'vitest'
import { R8D1167, r8d1167Of, r8d1167Line, r8d1167Level, isR8D1167, r8d1167Ids } from '../shared/social/npcR8d1167'

describe('NPC 自立情', () => {
  it('每人都有自立情记录', () => {
    for (const key of Object.keys(R8D1167)) {
      const v = r8d1167Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1167Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1167)[0]
    const v = r8d1167Of(key)!
    v.text = '污染'
    expect(r8d1167Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1167Of(bad)).toBeNull()
      expect(r8d1167Line(bad)).toBe('')
      expect(r8d1167Level(bad)).toBe(0)
      expect(isR8D1167(bad)).toBe(false)
    }
  })

  it('r8d1167Ids 与表键一致', () => {
    expect(r8d1167Ids()).toEqual(Object.keys(R8D1167))
  })

  it('r8d1167Level / isR8D1167 一致', () => {
    for (const key of Object.keys(R8D1167)) expect(r8d1167Level(key)).toBe(r8d1167Of(key)!.level)
    const hit = Object.keys(R8D1167).find((k) => r8d1167Level(k) >= 2)!
    expect(isR8D1167(hit)).toBe(true)
    expect(isR8D1167('nope')).toBe(false)
  })

  it('r8d1167Line 含文字', () => {
    const key = Object.keys(R8D1167)[0]
    expect(r8d1167Line(key)).toContain(r8d1167Of(key)!.text)
  })
})
