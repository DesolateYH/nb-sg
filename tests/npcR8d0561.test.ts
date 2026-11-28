import { describe, it, expect } from 'vitest'
import { R8D0561, r8d0561Of, r8d0561Line, r8d0561Level, isR8D0561, r8d0561Ids } from '../shared/social/npcR8d0561'

describe('NPC 幽默神', () => {
  it('每人都有幽默神记录', () => {
    for (const key of Object.keys(R8D0561)) {
      const v = r8d0561Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0561Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0561)[0]
    const v = r8d0561Of(key)!
    v.text = '污染'
    expect(r8d0561Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0561Of(bad)).toBeNull()
      expect(r8d0561Line(bad)).toBe('')
      expect(r8d0561Level(bad)).toBe(0)
      expect(isR8D0561(bad)).toBe(false)
    }
  })

  it('r8d0561Ids 与表键一致', () => {
    expect(r8d0561Ids()).toEqual(Object.keys(R8D0561))
  })

  it('r8d0561Level / isR8D0561 一致', () => {
    for (const key of Object.keys(R8D0561)) expect(r8d0561Level(key)).toBe(r8d0561Of(key)!.level)
    const hit = Object.keys(R8D0561).find((k) => r8d0561Level(k) >= 1)!
    expect(isR8D0561(hit)).toBe(true)
    expect(isR8D0561('nope')).toBe(false)
  })

  it('r8d0561Line 含文字', () => {
    const key = Object.keys(R8D0561)[0]
    expect(r8d0561Line(key)).toContain(r8d0561Of(key)!.text)
  })
})
