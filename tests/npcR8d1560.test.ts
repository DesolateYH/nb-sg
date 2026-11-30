import { describe, it, expect } from 'vitest'
import { R8D1560, r8d1560Of, r8d1560Line, r8d1560Level, isR8D1560, r8d1560Ids } from '../shared/social/npcR8d1560'

describe('NPC 朴实见', () => {
  it('每人都有朴实见记录', () => {
    for (const key of Object.keys(R8D1560)) {
      const v = r8d1560Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1560Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1560)[0]
    const v = r8d1560Of(key)!
    v.text = '污染'
    expect(r8d1560Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1560Of(bad)).toBeNull()
      expect(r8d1560Line(bad)).toBe('')
      expect(r8d1560Level(bad)).toBe(0)
      expect(isR8D1560(bad)).toBe(false)
    }
  })

  it('r8d1560Ids 与表键一致', () => {
    expect(r8d1560Ids()).toEqual(Object.keys(R8D1560))
  })

  it('r8d1560Level / isR8D1560 一致', () => {
    for (const key of Object.keys(R8D1560)) expect(r8d1560Level(key)).toBe(r8d1560Of(key)!.level)
    const hit = Object.keys(R8D1560).find((k) => r8d1560Level(k) >= 5)!
    expect(isR8D1560(hit)).toBe(true)
    expect(isR8D1560('nope')).toBe(false)
  })

  it('r8d1560Line 含文字', () => {
    const key = Object.keys(R8D1560)[0]
    expect(r8d1560Line(key)).toContain(r8d1560Of(key)!.text)
  })
})
