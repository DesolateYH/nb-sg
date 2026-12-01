import { describe, it, expect } from 'vitest'
import { R8D2597, r8d2597Of, r8d2597Line, r8d2597Level, isR8D2597, r8d2597Ids } from '../shared/social/npcR8d2597'

describe('NPC 恒心锐', () => {
  it('每人都有恒心锐记录', () => {
    for (const key of Object.keys(R8D2597)) {
      const v = r8d2597Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2597Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2597)[0]
    const v = r8d2597Of(key)!
    v.text = '污染'
    expect(r8d2597Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2597Of(bad)).toBeNull()
      expect(r8d2597Line(bad)).toBe('')
      expect(r8d2597Level(bad)).toBe(0)
      expect(isR8D2597(bad)).toBe(false)
    }
  })

  it('r8d2597Ids 与表键一致', () => {
    expect(r8d2597Ids()).toEqual(Object.keys(R8D2597))
  })

  it('r8d2597Level / isR8D2597 一致', () => {
    for (const key of Object.keys(R8D2597)) expect(r8d2597Level(key)).toBe(r8d2597Of(key)!.level)
    const hit = Object.keys(R8D2597).find((k) => r8d2597Level(k) >= 2)!
    expect(isR8D2597(hit)).toBe(true)
    expect(isR8D2597('nope')).toBe(false)
  })

  it('r8d2597Line 含文字', () => {
    const key = Object.keys(R8D2597)[0]
    expect(r8d2597Line(key)).toContain(r8d2597Of(key)!.text)
  })
})
