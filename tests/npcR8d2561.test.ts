import { describe, it, expect } from 'vitest'
import { R8D2561, r8d2561Of, r8d2561Line, r8d2561Level, isR8D2561, r8d2561Ids } from '../shared/social/npcR8d2561'

describe('NPC 幽默锐', () => {
  it('每人都有幽默锐记录', () => {
    for (const key of Object.keys(R8D2561)) {
      const v = r8d2561Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2561Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2561)[0]
    const v = r8d2561Of(key)!
    v.text = '污染'
    expect(r8d2561Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2561Of(bad)).toBeNull()
      expect(r8d2561Line(bad)).toBe('')
      expect(r8d2561Level(bad)).toBe(0)
      expect(isR8D2561(bad)).toBe(false)
    }
  })

  it('r8d2561Ids 与表键一致', () => {
    expect(r8d2561Ids()).toEqual(Object.keys(R8D2561))
  })

  it('r8d2561Level / isR8D2561 一致', () => {
    for (const key of Object.keys(R8D2561)) expect(r8d2561Level(key)).toBe(r8d2561Of(key)!.level)
    const hit = Object.keys(R8D2561).find((k) => r8d2561Level(k) >= 1)!
    expect(isR8D2561(hit)).toBe(true)
    expect(isR8D2561('nope')).toBe(false)
  })

  it('r8d2561Line 含文字', () => {
    const key = Object.keys(R8D2561)[0]
    expect(r8d2561Line(key)).toContain(r8d2561Of(key)!.text)
  })
})
