import { describe, it, expect } from 'vitest'
import { R8D0080, r8d0080Of, r8d0080Line, r8d0080Level, isR8D0080, r8d0080Ids } from '../shared/social/npcR8d0080'

describe('NPC 温柔度', () => {
  it('每人都有温柔度记录', () => {
    for (const key of Object.keys(R8D0080)) {
      const v = r8d0080Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0080Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0080)[0]
    const v = r8d0080Of(key)!
    v.text = '污染'
    expect(r8d0080Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0080Of(bad)).toBeNull()
      expect(r8d0080Line(bad)).toBe('')
      expect(r8d0080Level(bad)).toBe(0)
      expect(isR8D0080(bad)).toBe(false)
    }
  })

  it('r8d0080Ids 与表键一致', () => {
    expect(r8d0080Ids()).toEqual(Object.keys(R8D0080))
  })

  it('r8d0080Level / isR8D0080 一致', () => {
    for (const key of Object.keys(R8D0080)) expect(r8d0080Level(key)).toBe(r8d0080Of(key)!.level)
    const hit = Object.keys(R8D0080).find((k) => r8d0080Level(k) >= 5)!
    expect(isR8D0080(hit)).toBe(true)
    expect(isR8D0080('nope')).toBe(false)
  })

  it('r8d0080Line 含文字', () => {
    const key = Object.keys(R8D0080)[0]
    expect(r8d0080Line(key)).toContain(r8d0080Of(key)!.text)
  })
})
