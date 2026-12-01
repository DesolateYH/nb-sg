import { describe, it, expect } from 'vitest'
import { R8D2330, r8d2330Of, r8d2330Line, r8d2330Level, isR8D2330, r8d2330Ids } from '../shared/social/npcR8d2330'

describe('NPC 诚恳魂', () => {
  it('每人都有诚恳魂记录', () => {
    for (const key of Object.keys(R8D2330)) {
      const v = r8d2330Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2330Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2330)[0]
    const v = r8d2330Of(key)!
    v.text = '污染'
    expect(r8d2330Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2330Of(bad)).toBeNull()
      expect(r8d2330Line(bad)).toBe('')
      expect(r8d2330Level(bad)).toBe(0)
      expect(isR8D2330(bad)).toBe(false)
    }
  })

  it('r8d2330Ids 与表键一致', () => {
    expect(r8d2330Ids()).toEqual(Object.keys(R8D2330))
  })

  it('r8d2330Level / isR8D2330 一致', () => {
    for (const key of Object.keys(R8D2330)) expect(r8d2330Level(key)).toBe(r8d2330Of(key)!.level)
    const hit = Object.keys(R8D2330).find((k) => r8d2330Level(k) >= 5)!
    expect(isR8D2330(hit)).toBe(true)
    expect(isR8D2330('nope')).toBe(false)
  })

  it('r8d2330Line 含文字', () => {
    const key = Object.keys(R8D2330)[0]
    expect(r8d2330Line(key)).toContain(r8d2330Of(key)!.text)
  })
})
