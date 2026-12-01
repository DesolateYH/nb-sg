import { describe, it, expect } from 'vitest'
import { R8D2653, r8d2653Of, r8d2653Line, r8d2653Level, isR8D2653, r8d2653Ids } from '../shared/social/npcR8d2653'

describe('NPC 刚直韧', () => {
  it('每人都有刚直韧记录', () => {
    for (const key of Object.keys(R8D2653)) {
      const v = r8d2653Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2653Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2653)[0]
    const v = r8d2653Of(key)!
    v.text = '污染'
    expect(r8d2653Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2653Of(bad)).toBeNull()
      expect(r8d2653Line(bad)).toBe('')
      expect(r8d2653Level(bad)).toBe(0)
      expect(isR8D2653(bad)).toBe(false)
    }
  })

  it('r8d2653Ids 与表键一致', () => {
    expect(r8d2653Ids()).toEqual(Object.keys(R8D2653))
  })

  it('r8d2653Level / isR8D2653 一致', () => {
    for (const key of Object.keys(R8D2653)) expect(r8d2653Level(key)).toBe(r8d2653Of(key)!.level)
    const hit = Object.keys(R8D2653).find((k) => r8d2653Level(k) >= 3)!
    expect(isR8D2653(hit)).toBe(true)
    expect(isR8D2653('nope')).toBe(false)
  })

  it('r8d2653Line 含文字', () => {
    const key = Object.keys(R8D2653)[0]
    expect(r8d2653Line(key)).toContain(r8d2653Of(key)!.text)
  })
})
