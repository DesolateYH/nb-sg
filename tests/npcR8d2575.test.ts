import { describe, it, expect } from 'vitest'
import { R8D2575, r8d2575Of, r8d2575Line, r8d2575Level, isR8D2575, r8d2575Ids } from '../shared/social/npcR8d2575'

describe('NPC 豪放锐', () => {
  it('每人都有豪放锐记录', () => {
    for (const key of Object.keys(R8D2575)) {
      const v = r8d2575Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2575Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2575)[0]
    const v = r8d2575Of(key)!
    v.text = '污染'
    expect(r8d2575Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2575Of(bad)).toBeNull()
      expect(r8d2575Line(bad)).toBe('')
      expect(r8d2575Level(bad)).toBe(0)
      expect(isR8D2575(bad)).toBe(false)
    }
  })

  it('r8d2575Ids 与表键一致', () => {
    expect(r8d2575Ids()).toEqual(Object.keys(R8D2575))
  })

  it('r8d2575Level / isR8D2575 一致', () => {
    for (const key of Object.keys(R8D2575)) expect(r8d2575Level(key)).toBe(r8d2575Of(key)!.level)
    const hit = Object.keys(R8D2575).find((k) => r8d2575Level(k) >= 5)!
    expect(isR8D2575(hit)).toBe(true)
    expect(isR8D2575('nope')).toBe(false)
  })

  it('r8d2575Line 含文字', () => {
    const key = Object.keys(R8D2575)[0]
    expect(r8d2575Line(key)).toContain(r8d2575Of(key)!.text)
  })
})
