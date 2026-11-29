import { describe, it, expect } from 'vitest'
import { R8D0878, r8d0878Of, r8d0878Line, r8d0878Level, isR8D0878, r8d0878Ids } from '../shared/social/npcR8d0878'

describe('NPC 真诚胆', () => {
  it('每人都有真诚胆记录', () => {
    for (const key of Object.keys(R8D0878)) {
      const v = r8d0878Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0878Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0878)[0]
    const v = r8d0878Of(key)!
    v.text = '污染'
    expect(r8d0878Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0878Of(bad)).toBeNull()
      expect(r8d0878Line(bad)).toBe('')
      expect(r8d0878Level(bad)).toBe(0)
      expect(isR8D0878(bad)).toBe(false)
    }
  })

  it('r8d0878Ids 与表键一致', () => {
    expect(r8d0878Ids()).toEqual(Object.keys(R8D0878))
  })

  it('r8d0878Level / isR8D0878 一致', () => {
    for (const key of Object.keys(R8D0878)) expect(r8d0878Level(key)).toBe(r8d0878Of(key)!.level)
    const hit = Object.keys(R8D0878).find((k) => r8d0878Level(k) >= 3)!
    expect(isR8D0878(hit)).toBe(true)
    expect(isR8D0878('nope')).toBe(false)
  })

  it('r8d0878Line 含文字', () => {
    const key = Object.keys(R8D0878)[0]
    expect(r8d0878Line(key)).toContain(r8d0878Of(key)!.text)
  })
})
