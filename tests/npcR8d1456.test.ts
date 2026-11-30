import { describe, it, expect } from 'vitest'
import { R8D1456, r8d1456Of, r8d1456Line, r8d1456Level, isR8D1456, r8d1456Ids } from '../shared/social/npcR8d1456'

describe('NPC 仁厚思', () => {
  it('每人都有仁厚思记录', () => {
    for (const key of Object.keys(R8D1456)) {
      const v = r8d1456Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1456Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1456)[0]
    const v = r8d1456Of(key)!
    v.text = '污染'
    expect(r8d1456Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1456Of(bad)).toBeNull()
      expect(r8d1456Line(bad)).toBe('')
      expect(r8d1456Level(bad)).toBe(0)
      expect(isR8D1456(bad)).toBe(false)
    }
  })

  it('r8d1456Ids 与表键一致', () => {
    expect(r8d1456Ids()).toEqual(Object.keys(R8D1456))
  })

  it('r8d1456Level / isR8D1456 一致', () => {
    for (const key of Object.keys(R8D1456)) expect(r8d1456Level(key)).toBe(r8d1456Of(key)!.level)
    const hit = Object.keys(R8D1456).find((k) => r8d1456Level(k) >= 1)!
    expect(isR8D1456(hit)).toBe(true)
    expect(isR8D1456('nope')).toBe(false)
  })

  it('r8d1456Line 含文字', () => {
    const key = Object.keys(R8D1456)[0]
    expect(r8d1456Line(key)).toContain(r8d1456Of(key)!.text)
  })
})
