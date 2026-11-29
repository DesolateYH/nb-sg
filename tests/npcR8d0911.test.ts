import { describe, it, expect } from 'vitest'
import { R8D0911, r8d0911Of, r8d0911Line, r8d0911Level, isR8D0911, r8d0911Ids } from '../shared/social/npcR8d0911'

describe('NPC 从容锋', () => {
  it('每人都有从容锋记录', () => {
    for (const key of Object.keys(R8D0911)) {
      const v = r8d0911Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0911Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0911)[0]
    const v = r8d0911Of(key)!
    v.text = '污染'
    expect(r8d0911Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0911Of(bad)).toBeNull()
      expect(r8d0911Line(bad)).toBe('')
      expect(r8d0911Level(bad)).toBe(0)
      expect(isR8D0911(bad)).toBe(false)
    }
  })

  it('r8d0911Ids 与表键一致', () => {
    expect(r8d0911Ids()).toEqual(Object.keys(R8D0911))
  })

  it('r8d0911Level / isR8D0911 一致', () => {
    for (const key of Object.keys(R8D0911)) expect(r8d0911Level(key)).toBe(r8d0911Of(key)!.level)
    const hit = Object.keys(R8D0911).find((k) => r8d0911Level(k) >= 1)!
    expect(isR8D0911(hit)).toBe(true)
    expect(isR8D0911('nope')).toBe(false)
  })

  it('r8d0911Line 含文字', () => {
    const key = Object.keys(R8D0911)[0]
    expect(r8d0911Line(key)).toContain(r8d0911Of(key)!.text)
  })
})
