import { describe, it, expect } from 'vitest'
import { R8D2301, r8d2301Of, r8d2301Line, r8d2301Level, isR8D2301, r8d2301Ids } from '../shared/social/npcR8d2301'

describe('NPC 聪慧魂', () => {
  it('每人都有聪慧魂记录', () => {
    for (const key of Object.keys(R8D2301)) {
      const v = r8d2301Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2301Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2301)[0]
    const v = r8d2301Of(key)!
    v.text = '污染'
    expect(r8d2301Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2301Of(bad)).toBeNull()
      expect(r8d2301Line(bad)).toBe('')
      expect(r8d2301Level(bad)).toBe(0)
      expect(isR8D2301(bad)).toBe(false)
    }
  })

  it('r8d2301Ids 与表键一致', () => {
    expect(r8d2301Ids()).toEqual(Object.keys(R8D2301))
  })

  it('r8d2301Level / isR8D2301 一致', () => {
    for (const key of Object.keys(R8D2301)) expect(r8d2301Level(key)).toBe(r8d2301Of(key)!.level)
    const hit = Object.keys(R8D2301).find((k) => r8d2301Level(k) >= 1)!
    expect(isR8D2301(hit)).toBe(true)
    expect(isR8D2301('nope')).toBe(false)
  })

  it('r8d2301Line 含文字', () => {
    const key = Object.keys(R8D2301)[0]
    expect(r8d2301Line(key)).toContain(r8d2301Of(key)!.text)
  })
})
