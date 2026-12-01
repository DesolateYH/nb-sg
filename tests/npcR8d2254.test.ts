import { describe, it, expect } from 'vitest'
import { R8D2254, r8d2254Of, r8d2254Line, r8d2254Level, isR8D2254, r8d2254Ids } from '../shared/social/npcR8d2254'

describe('NPC 仗义态', () => {
  it('每人都有仗义态记录', () => {
    for (const key of Object.keys(R8D2254)) {
      const v = r8d2254Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2254Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2254)[0]
    const v = r8d2254Of(key)!
    v.text = '污染'
    expect(r8d2254Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2254Of(bad)).toBeNull()
      expect(r8d2254Line(bad)).toBe('')
      expect(r8d2254Level(bad)).toBe(0)
      expect(isR8D2254(bad)).toBe(false)
    }
  })

  it('r8d2254Ids 与表键一致', () => {
    expect(r8d2254Ids()).toEqual(Object.keys(R8D2254))
  })

  it('r8d2254Level / isR8D2254 一致', () => {
    for (const key of Object.keys(R8D2254)) expect(r8d2254Level(key)).toBe(r8d2254Of(key)!.level)
    const hit = Object.keys(R8D2254).find((k) => r8d2254Level(k) >= 4)!
    expect(isR8D2254(hit)).toBe(true)
    expect(isR8D2254('nope')).toBe(false)
  })

  it('r8d2254Line 含文字', () => {
    const key = Object.keys(R8D2254)[0]
    expect(r8d2254Line(key)).toContain(r8d2254Of(key)!.text)
  })
})
