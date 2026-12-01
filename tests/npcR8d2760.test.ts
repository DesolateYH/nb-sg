import { describe, it, expect } from 'vitest'
import { R8D2760, r8d2760Of, r8d2760Line, r8d2760Level, isR8D2760, r8d2760Ids } from '../shared/social/npcR8d2760'

describe('NPC 朴实朗', () => {
  it('每人都有朴实朗记录', () => {
    for (const key of Object.keys(R8D2760)) {
      const v = r8d2760Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2760Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2760)[0]
    const v = r8d2760Of(key)!
    v.text = '污染'
    expect(r8d2760Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2760Of(bad)).toBeNull()
      expect(r8d2760Line(bad)).toBe('')
      expect(r8d2760Level(bad)).toBe(0)
      expect(isR8D2760(bad)).toBe(false)
    }
  })

  it('r8d2760Ids 与表键一致', () => {
    expect(r8d2760Ids()).toEqual(Object.keys(R8D2760))
  })

  it('r8d2760Level / isR8D2760 一致', () => {
    for (const key of Object.keys(R8D2760)) expect(r8d2760Level(key)).toBe(r8d2760Of(key)!.level)
    const hit = Object.keys(R8D2760).find((k) => r8d2760Level(k) >= 5)!
    expect(isR8D2760(hit)).toBe(true)
    expect(isR8D2760('nope')).toBe(false)
  })

  it('r8d2760Line 含文字', () => {
    const key = Object.keys(R8D2760)[0]
    expect(r8d2760Line(key)).toContain(r8d2760Of(key)!.text)
  })
})
