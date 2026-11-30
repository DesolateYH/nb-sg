import { describe, it, expect } from 'vitest'
import { R8D1384, r8d1384Of, r8d1384Line, r8d1384Level, isR8D1384, r8d1384Ids } from '../shared/social/npcR8d1384'

describe('NPC 朴素念', () => {
  it('每人都有朴素念记录', () => {
    for (const key of Object.keys(R8D1384)) {
      const v = r8d1384Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1384Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1384)[0]
    const v = r8d1384Of(key)!
    v.text = '污染'
    expect(r8d1384Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1384Of(bad)).toBeNull()
      expect(r8d1384Line(bad)).toBe('')
      expect(r8d1384Level(bad)).toBe(0)
      expect(isR8D1384(bad)).toBe(false)
    }
  })

  it('r8d1384Ids 与表键一致', () => {
    expect(r8d1384Ids()).toEqual(Object.keys(R8D1384))
  })

  it('r8d1384Level / isR8D1384 一致', () => {
    for (const key of Object.keys(R8D1384)) expect(r8d1384Level(key)).toBe(r8d1384Of(key)!.level)
    const hit = Object.keys(R8D1384).find((k) => r8d1384Level(k) >= 4)!
    expect(isR8D1384(hit)).toBe(true)
    expect(isR8D1384('nope')).toBe(false)
  })

  it('r8d1384Line 含文字', () => {
    const key = Object.keys(R8D1384)[0]
    expect(r8d1384Line(key)).toContain(r8d1384Of(key)!.text)
  })
})
