import { describe, it, expect } from 'vitest'
import { R8D2080, r8d2080Of, r8d2080Line, r8d2080Level, isR8D2080, r8d2080Ids } from '../shared/social/npcR8d2080'

describe('NPC 温柔风', () => {
  it('每人都有温柔风记录', () => {
    for (const key of Object.keys(R8D2080)) {
      const v = r8d2080Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2080Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2080)[0]
    const v = r8d2080Of(key)!
    v.text = '污染'
    expect(r8d2080Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2080Of(bad)).toBeNull()
      expect(r8d2080Line(bad)).toBe('')
      expect(r8d2080Level(bad)).toBe(0)
      expect(isR8D2080(bad)).toBe(false)
    }
  })

  it('r8d2080Ids 与表键一致', () => {
    expect(r8d2080Ids()).toEqual(Object.keys(R8D2080))
  })

  it('r8d2080Level / isR8D2080 一致', () => {
    for (const key of Object.keys(R8D2080)) expect(r8d2080Level(key)).toBe(r8d2080Of(key)!.level)
    const hit = Object.keys(R8D2080).find((k) => r8d2080Level(k) >= 5)!
    expect(isR8D2080(hit)).toBe(true)
    expect(isR8D2080('nope')).toBe(false)
  })

  it('r8d2080Line 含文字', () => {
    const key = Object.keys(R8D2080)[0]
    expect(r8d2080Line(key)).toContain(r8d2080Of(key)!.text)
  })
})
