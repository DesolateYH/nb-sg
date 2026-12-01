import { describe, it, expect } from 'vitest'
import { R8D2997, r8d2997Of, r8d2997Line, r8d2997Level, isR8D2997, r8d2997Ids } from '../shared/social/npcR8d2997'

describe('NPC 恒心穆', () => {
  it('每人都有恒心穆记录', () => {
    for (const key of Object.keys(R8D2997)) {
      const v = r8d2997Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2997Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2997)[0]
    const v = r8d2997Of(key)!
    v.text = '污染'
    expect(r8d2997Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2997Of(bad)).toBeNull()
      expect(r8d2997Line(bad)).toBe('')
      expect(r8d2997Level(bad)).toBe(0)
      expect(isR8D2997(bad)).toBe(false)
    }
  })

  it('r8d2997Ids 与表键一致', () => {
    expect(r8d2997Ids()).toEqual(Object.keys(R8D2997))
  })

  it('r8d2997Level / isR8D2997 一致', () => {
    for (const key of Object.keys(R8D2997)) expect(r8d2997Level(key)).toBe(r8d2997Of(key)!.level)
    const hit = Object.keys(R8D2997).find((k) => r8d2997Level(k) >= 2)!
    expect(isR8D2997(hit)).toBe(true)
    expect(isR8D2997('nope')).toBe(false)
  })

  it('r8d2997Line 含文字', () => {
    const key = Object.keys(R8D2997)[0]
    expect(r8d2997Line(key)).toContain(r8d2997Of(key)!.text)
  })
})
