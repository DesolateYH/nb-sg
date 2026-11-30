import { describe, it, expect } from 'vitest'
import { R8D1290, r8d1290Of, r8d1290Line, r8d1290Level, isR8D1290, r8d1290Ids } from '../shared/social/npcR8d1290'

describe('NPC 守时意', () => {
  it('每人都有守时意记录', () => {
    for (const key of Object.keys(R8D1290)) {
      const v = r8d1290Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1290Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1290)[0]
    const v = r8d1290Of(key)!
    v.text = '污染'
    expect(r8d1290Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1290Of(bad)).toBeNull()
      expect(r8d1290Line(bad)).toBe('')
      expect(r8d1290Level(bad)).toBe(0)
      expect(isR8D1290(bad)).toBe(false)
    }
  })

  it('r8d1290Ids 与表键一致', () => {
    expect(r8d1290Ids()).toEqual(Object.keys(R8D1290))
  })

  it('r8d1290Level / isR8D1290 一致', () => {
    for (const key of Object.keys(R8D1290)) expect(r8d1290Level(key)).toBe(r8d1290Of(key)!.level)
    const hit = Object.keys(R8D1290).find((k) => r8d1290Level(k) >= 5)!
    expect(isR8D1290(hit)).toBe(true)
    expect(isR8D1290('nope')).toBe(false)
  })

  it('r8d1290Line 含文字', () => {
    const key = Object.keys(R8D1290)[0]
    expect(r8d1290Line(key)).toContain(r8d1290Of(key)!.text)
  })
})
