import { describe, it, expect } from 'vitest'
import { R8D1911, r8d1911Of, r8d1911Line, r8d1911Level, isR8D1911, r8d1911Ids } from '../shared/social/npcR8d1911'

describe('NPC 从容怀', () => {
  it('每人都有从容怀记录', () => {
    for (const key of Object.keys(R8D1911)) {
      const v = r8d1911Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1911Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1911)[0]
    const v = r8d1911Of(key)!
    v.text = '污染'
    expect(r8d1911Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1911Of(bad)).toBeNull()
      expect(r8d1911Line(bad)).toBe('')
      expect(r8d1911Level(bad)).toBe(0)
      expect(isR8D1911(bad)).toBe(false)
    }
  })

  it('r8d1911Ids 与表键一致', () => {
    expect(r8d1911Ids()).toEqual(Object.keys(R8D1911))
  })

  it('r8d1911Level / isR8D1911 一致', () => {
    for (const key of Object.keys(R8D1911)) expect(r8d1911Level(key)).toBe(r8d1911Of(key)!.level)
    const hit = Object.keys(R8D1911).find((k) => r8d1911Level(k) >= 1)!
    expect(isR8D1911(hit)).toBe(true)
    expect(isR8D1911('nope')).toBe(false)
  })

  it('r8d1911Line 含文字', () => {
    const key = Object.keys(R8D1911)[0]
    expect(r8d1911Line(key)).toContain(r8d1911Of(key)!.text)
  })
})
