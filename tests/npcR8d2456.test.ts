import { describe, it, expect } from 'vitest'
import { R8D2456, r8d2456Of, r8d2456Line, r8d2456Level, isR8D2456, r8d2456Ids } from '../shared/social/npcR8d2456'

describe('NPC 仁厚魄', () => {
  it('每人都有仁厚魄记录', () => {
    for (const key of Object.keys(R8D2456)) {
      const v = r8d2456Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2456Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2456)[0]
    const v = r8d2456Of(key)!
    v.text = '污染'
    expect(r8d2456Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2456Of(bad)).toBeNull()
      expect(r8d2456Line(bad)).toBe('')
      expect(r8d2456Level(bad)).toBe(0)
      expect(isR8D2456(bad)).toBe(false)
    }
  })

  it('r8d2456Ids 与表键一致', () => {
    expect(r8d2456Ids()).toEqual(Object.keys(R8D2456))
  })

  it('r8d2456Level / isR8D2456 一致', () => {
    for (const key of Object.keys(R8D2456)) expect(r8d2456Level(key)).toBe(r8d2456Of(key)!.level)
    const hit = Object.keys(R8D2456).find((k) => r8d2456Level(k) >= 1)!
    expect(isR8D2456(hit)).toBe(true)
    expect(isR8D2456('nope')).toBe(false)
  })

  it('r8d2456Line 含文字', () => {
    const key = Object.keys(R8D2456)[0]
    expect(r8d2456Line(key)).toContain(r8d2456Of(key)!.text)
  })
})
