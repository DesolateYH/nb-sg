import { describe, it, expect } from 'vitest'
import { R8D2878, r8d2878Of, r8d2878Line, r8d2878Level, isR8D2878, r8d2878Ids } from '../shared/social/npcR8d2878'

describe('NPC 真诚肃', () => {
  it('每人都有真诚肃记录', () => {
    for (const key of Object.keys(R8D2878)) {
      const v = r8d2878Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2878Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2878)[0]
    const v = r8d2878Of(key)!
    v.text = '污染'
    expect(r8d2878Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2878Of(bad)).toBeNull()
      expect(r8d2878Line(bad)).toBe('')
      expect(r8d2878Level(bad)).toBe(0)
      expect(isR8D2878(bad)).toBe(false)
    }
  })

  it('r8d2878Ids 与表键一致', () => {
    expect(r8d2878Ids()).toEqual(Object.keys(R8D2878))
  })

  it('r8d2878Level / isR8D2878 一致', () => {
    for (const key of Object.keys(R8D2878)) expect(r8d2878Level(key)).toBe(r8d2878Of(key)!.level)
    const hit = Object.keys(R8D2878).find((k) => r8d2878Level(k) >= 3)!
    expect(isR8D2878(hit)).toBe(true)
    expect(isR8D2878('nope')).toBe(false)
  })

  it('r8d2878Line 含文字', () => {
    const key = Object.keys(R8D2878)[0]
    expect(r8d2878Line(key)).toContain(r8d2878Of(key)!.text)
  })
})
