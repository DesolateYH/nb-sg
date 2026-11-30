import { describe, it, expect } from 'vitest'
import { R8D1112, r8d1112Of, r8d1112Line, r8d1112Level, isR8D1112, r8d1112Ids } from '../shared/social/npcR8d1112'

describe('NPC 镇定情', () => {
  it('每人都有镇定情记录', () => {
    for (const key of Object.keys(R8D1112)) {
      const v = r8d1112Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1112Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1112)[0]
    const v = r8d1112Of(key)!
    v.text = '污染'
    expect(r8d1112Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1112Of(bad)).toBeNull()
      expect(r8d1112Line(bad)).toBe('')
      expect(r8d1112Level(bad)).toBe(0)
      expect(isR8D1112(bad)).toBe(false)
    }
  })

  it('r8d1112Ids 与表键一致', () => {
    expect(r8d1112Ids()).toEqual(Object.keys(R8D1112))
  })

  it('r8d1112Level / isR8D1112 一致', () => {
    for (const key of Object.keys(R8D1112)) expect(r8d1112Level(key)).toBe(r8d1112Of(key)!.level)
    const hit = Object.keys(R8D1112).find((k) => r8d1112Level(k) >= 2)!
    expect(isR8D1112(hit)).toBe(true)
    expect(isR8D1112('nope')).toBe(false)
  })

  it('r8d1112Line 含文字', () => {
    const key = Object.keys(R8D1112)[0]
    expect(r8d1112Line(key)).toContain(r8d1112Of(key)!.text)
  })
})
