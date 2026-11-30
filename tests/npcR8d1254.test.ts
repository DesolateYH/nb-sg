import { describe, it, expect } from 'vitest'
import { R8D1254, r8d1254Of, r8d1254Line, r8d1254Level, isR8D1254, r8d1254Ids } from '../shared/social/npcR8d1254'

describe('NPC 仗义意', () => {
  it('每人都有仗义意记录', () => {
    for (const key of Object.keys(R8D1254)) {
      const v = r8d1254Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1254Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1254)[0]
    const v = r8d1254Of(key)!
    v.text = '污染'
    expect(r8d1254Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1254Of(bad)).toBeNull()
      expect(r8d1254Line(bad)).toBe('')
      expect(r8d1254Level(bad)).toBe(0)
      expect(isR8D1254(bad)).toBe(false)
    }
  })

  it('r8d1254Ids 与表键一致', () => {
    expect(r8d1254Ids()).toEqual(Object.keys(R8D1254))
  })

  it('r8d1254Level / isR8D1254 一致', () => {
    for (const key of Object.keys(R8D1254)) expect(r8d1254Level(key)).toBe(r8d1254Of(key)!.level)
    const hit = Object.keys(R8D1254).find((k) => r8d1254Level(k) >= 4)!
    expect(isR8D1254(hit)).toBe(true)
    expect(isR8D1254('nope')).toBe(false)
  })

  it('r8d1254Line 含文字', () => {
    const key = Object.keys(R8D1254)[0]
    expect(r8d1254Line(key)).toContain(r8d1254Of(key)!.text)
  })
})
