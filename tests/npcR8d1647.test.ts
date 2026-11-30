import { describe, it, expect } from 'vitest'
import { R8D1647, r8d1647Of, r8d1647Line, r8d1647Level, isR8D1647, r8d1647Ids } from '../shared/social/npcR8d1647'

describe('NPC 精明识', () => {
  it('每人都有精明识记录', () => {
    for (const key of Object.keys(R8D1647)) {
      const v = r8d1647Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1647Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1647)[0]
    const v = r8d1647Of(key)!
    v.text = '污染'
    expect(r8d1647Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1647Of(bad)).toBeNull()
      expect(r8d1647Line(bad)).toBe('')
      expect(r8d1647Level(bad)).toBe(0)
      expect(isR8D1647(bad)).toBe(false)
    }
  })

  it('r8d1647Ids 与表键一致', () => {
    expect(r8d1647Ids()).toEqual(Object.keys(R8D1647))
  })

  it('r8d1647Level / isR8D1647 一致', () => {
    for (const key of Object.keys(R8D1647)) expect(r8d1647Level(key)).toBe(r8d1647Of(key)!.level)
    const hit = Object.keys(R8D1647).find((k) => r8d1647Level(k) >= 2)!
    expect(isR8D1647(hit)).toBe(true)
    expect(isR8D1647('nope')).toBe(false)
  })

  it('r8d1647Line 含文字', () => {
    const key = Object.keys(R8D1647)[0]
    expect(r8d1647Line(key)).toContain(r8d1647Of(key)!.text)
  })
})
