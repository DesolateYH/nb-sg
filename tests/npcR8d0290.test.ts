import { describe, it, expect } from 'vitest'
import { R8D0290, r8d0290Of, r8d0290Line, r8d0290Level, isR8D0290, r8d0290Ids } from '../shared/social/npcR8d0290'

describe('NPC 守时性', () => {
  it('每人都有守时性记录', () => {
    for (const key of Object.keys(R8D0290)) {
      const v = r8d0290Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0290Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0290)[0]
    const v = r8d0290Of(key)!
    v.text = '污染'
    expect(r8d0290Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0290Of(bad)).toBeNull()
      expect(r8d0290Line(bad)).toBe('')
      expect(r8d0290Level(bad)).toBe(0)
      expect(isR8D0290(bad)).toBe(false)
    }
  })

  it('r8d0290Ids 与表键一致', () => {
    expect(r8d0290Ids()).toEqual(Object.keys(R8D0290))
  })

  it('r8d0290Level / isR8D0290 一致', () => {
    for (const key of Object.keys(R8D0290)) expect(r8d0290Level(key)).toBe(r8d0290Of(key)!.level)
    const hit = Object.keys(R8D0290).find((k) => r8d0290Level(k) >= 5)!
    expect(isR8D0290(hit)).toBe(true)
    expect(isR8D0290('nope')).toBe(false)
  })

  it('r8d0290Line 含文字', () => {
    const key = Object.keys(R8D0290)[0]
    expect(r8d0290Line(key)).toContain(r8d0290Of(key)!.text)
  })
})
