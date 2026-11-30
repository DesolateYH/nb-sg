import { describe, it, expect } from 'vitest'
import { R8D1477, r8d1477Of, r8d1477Line, r8d1477Level, isR8D1477, r8d1477Ids } from '../shared/social/npcR8d1477'

describe('NPC 坦率思', () => {
  it('每人都有坦率思记录', () => {
    for (const key of Object.keys(R8D1477)) {
      const v = r8d1477Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1477Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1477)[0]
    const v = r8d1477Of(key)!
    v.text = '污染'
    expect(r8d1477Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1477Of(bad)).toBeNull()
      expect(r8d1477Line(bad)).toBe('')
      expect(r8d1477Level(bad)).toBe(0)
      expect(isR8D1477(bad)).toBe(false)
    }
  })

  it('r8d1477Ids 与表键一致', () => {
    expect(r8d1477Ids()).toEqual(Object.keys(R8D1477))
  })

  it('r8d1477Level / isR8D1477 一致', () => {
    for (const key of Object.keys(R8D1477)) expect(r8d1477Level(key)).toBe(r8d1477Of(key)!.level)
    const hit = Object.keys(R8D1477).find((k) => r8d1477Level(k) >= 2)!
    expect(isR8D1477(hit)).toBe(true)
    expect(isR8D1477('nope')).toBe(false)
  })

  it('r8d1477Line 含文字', () => {
    const key = Object.keys(R8D1477)[0]
    expect(r8d1477Line(key)).toContain(r8d1477Of(key)!.text)
  })
})
