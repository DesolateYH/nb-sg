import { describe, it, expect } from 'vitest'
import { R8D0140, r8d0140Of, r8d0140Line, r8d0140Level, isR8D0140, r8d0140Ids } from '../shared/social/npcR8d0140'

describe('NPC 亲切感', () => {
  it('每人都有亲切感记录', () => {
    for (const key of Object.keys(R8D0140)) {
      const v = r8d0140Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0140Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0140)[0]
    const v = r8d0140Of(key)!
    v.text = '污染'
    expect(r8d0140Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0140Of(bad)).toBeNull()
      expect(r8d0140Line(bad)).toBe('')
      expect(r8d0140Level(bad)).toBe(0)
      expect(isR8D0140(bad)).toBe(false)
    }
  })

  it('r8d0140Ids 与表键一致', () => {
    expect(r8d0140Ids()).toEqual(Object.keys(R8D0140))
  })

  it('r8d0140Level / isR8D0140 一致', () => {
    for (const key of Object.keys(R8D0140)) expect(r8d0140Level(key)).toBe(r8d0140Of(key)!.level)
    const hit = Object.keys(R8D0140).find((k) => r8d0140Level(k) >= 5)!
    expect(isR8D0140(hit)).toBe(true)
    expect(isR8D0140('nope')).toBe(false)
  })

  it('r8d0140Line 含文字', () => {
    const key = Object.keys(R8D0140)[0]
    expect(r8d0140Line(key)).toContain(r8d0140Of(key)!.text)
  })
})
