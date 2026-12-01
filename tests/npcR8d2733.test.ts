import { describe, it, expect } from 'vitest'
import { R8D2733, r8d2733Of, r8d2733Line, r8d2733Level, isR8D2733, r8d2733Ids } from '../shared/social/npcR8d2733'

describe('NPC 开朗朗', () => {
  it('每人都有开朗朗记录', () => {
    for (const key of Object.keys(R8D2733)) {
      const v = r8d2733Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2733Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2733)[0]
    const v = r8d2733Of(key)!
    v.text = '污染'
    expect(r8d2733Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2733Of(bad)).toBeNull()
      expect(r8d2733Line(bad)).toBe('')
      expect(r8d2733Level(bad)).toBe(0)
      expect(isR8D2733(bad)).toBe(false)
    }
  })

  it('r8d2733Ids 与表键一致', () => {
    expect(r8d2733Ids()).toEqual(Object.keys(R8D2733))
  })

  it('r8d2733Level / isR8D2733 一致', () => {
    for (const key of Object.keys(R8D2733)) expect(r8d2733Level(key)).toBe(r8d2733Of(key)!.level)
    const hit = Object.keys(R8D2733).find((k) => r8d2733Level(k) >= 3)!
    expect(isR8D2733(hit)).toBe(true)
    expect(isR8D2733('nope')).toBe(false)
  })

  it('r8d2733Line 含文字', () => {
    const key = Object.keys(R8D2733)[0]
    expect(r8d2733Line(key)).toContain(r8d2733Of(key)!.text)
  })
})
