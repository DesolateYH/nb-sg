import { describe, it, expect } from 'vitest'
import { R8D2911, r8d2911Of, r8d2911Line, r8d2911Level, isR8D2911, r8d2911Ids } from '../shared/social/npcR8d2911'

describe('NPC 从容穆', () => {
  it('每人都有从容穆记录', () => {
    for (const key of Object.keys(R8D2911)) {
      const v = r8d2911Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2911Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2911)[0]
    const v = r8d2911Of(key)!
    v.text = '污染'
    expect(r8d2911Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2911Of(bad)).toBeNull()
      expect(r8d2911Line(bad)).toBe('')
      expect(r8d2911Level(bad)).toBe(0)
      expect(isR8D2911(bad)).toBe(false)
    }
  })

  it('r8d2911Ids 与表键一致', () => {
    expect(r8d2911Ids()).toEqual(Object.keys(R8D2911))
  })

  it('r8d2911Level / isR8D2911 一致', () => {
    for (const key of Object.keys(R8D2911)) expect(r8d2911Level(key)).toBe(r8d2911Of(key)!.level)
    const hit = Object.keys(R8D2911).find((k) => r8d2911Level(k) >= 1)!
    expect(isR8D2911(hit)).toBe(true)
    expect(isR8D2911('nope')).toBe(false)
  })

  it('r8d2911Line 含文字', () => {
    const key = Object.keys(R8D2911)[0]
    expect(r8d2911Line(key)).toContain(r8d2911Of(key)!.text)
  })
})
