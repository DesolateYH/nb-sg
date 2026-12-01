import { describe, it, expect } from 'vitest'
import { R8D2450, r8d2450Of, r8d2450Line, r8d2450Level, isR8D2450, r8d2450Ids } from '../shared/social/npcR8d2450'

describe('NPC 世故魄', () => {
  it('每人都有世故魄记录', () => {
    for (const key of Object.keys(R8D2450)) {
      const v = r8d2450Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2450Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2450)[0]
    const v = r8d2450Of(key)!
    v.text = '污染'
    expect(r8d2450Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2450Of(bad)).toBeNull()
      expect(r8d2450Line(bad)).toBe('')
      expect(r8d2450Level(bad)).toBe(0)
      expect(isR8D2450(bad)).toBe(false)
    }
  })

  it('r8d2450Ids 与表键一致', () => {
    expect(r8d2450Ids()).toEqual(Object.keys(R8D2450))
  })

  it('r8d2450Level / isR8D2450 一致', () => {
    for (const key of Object.keys(R8D2450)) expect(r8d2450Level(key)).toBe(r8d2450Of(key)!.level)
    const hit = Object.keys(R8D2450).find((k) => r8d2450Level(k) >= 5)!
    expect(isR8D2450(hit)).toBe(true)
    expect(isR8D2450('nope')).toBe(false)
  })

  it('r8d2450Line 含文字', () => {
    const key = Object.keys(R8D2450)[0]
    expect(r8d2450Line(key)).toContain(r8d2450Of(key)!.text)
  })
})
