import { describe, it, expect } from 'vitest'
import { R8D1760, r8d1760Of, r8d1760Line, r8d1760Level, isR8D1760, r8d1760Ids } from '../shared/social/npcR8d1760'

describe('NPC 朴实品', () => {
  it('每人都有朴实品记录', () => {
    for (const key of Object.keys(R8D1760)) {
      const v = r8d1760Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1760Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1760)[0]
    const v = r8d1760Of(key)!
    v.text = '污染'
    expect(r8d1760Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1760Of(bad)).toBeNull()
      expect(r8d1760Line(bad)).toBe('')
      expect(r8d1760Level(bad)).toBe(0)
      expect(isR8D1760(bad)).toBe(false)
    }
  })

  it('r8d1760Ids 与表键一致', () => {
    expect(r8d1760Ids()).toEqual(Object.keys(R8D1760))
  })

  it('r8d1760Level / isR8D1760 一致', () => {
    for (const key of Object.keys(R8D1760)) expect(r8d1760Level(key)).toBe(r8d1760Of(key)!.level)
    const hit = Object.keys(R8D1760).find((k) => r8d1760Level(k) >= 5)!
    expect(isR8D1760(hit)).toBe(true)
    expect(isR8D1760('nope')).toBe(false)
  })

  it('r8d1760Line 含文字', () => {
    const key = Object.keys(R8D1760)[0]
    expect(r8d1760Line(key)).toContain(r8d1760Of(key)!.text)
  })
})
