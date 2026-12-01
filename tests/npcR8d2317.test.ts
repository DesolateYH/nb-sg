import { describe, it, expect } from 'vitest'
import { R8D2317, r8d2317Of, r8d2317Line, r8d2317Level, isR8D2317, r8d2317Ids } from '../shared/social/npcR8d2317'

describe('NPC 执着魂', () => {
  it('每人都有执着魂记录', () => {
    for (const key of Object.keys(R8D2317)) {
      const v = r8d2317Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2317Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2317)[0]
    const v = r8d2317Of(key)!
    v.text = '污染'
    expect(r8d2317Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2317Of(bad)).toBeNull()
      expect(r8d2317Line(bad)).toBe('')
      expect(r8d2317Level(bad)).toBe(0)
      expect(isR8D2317(bad)).toBe(false)
    }
  })

  it('r8d2317Ids 与表键一致', () => {
    expect(r8d2317Ids()).toEqual(Object.keys(R8D2317))
  })

  it('r8d2317Level / isR8D2317 一致', () => {
    for (const key of Object.keys(R8D2317)) expect(r8d2317Level(key)).toBe(r8d2317Of(key)!.level)
    const hit = Object.keys(R8D2317).find((k) => r8d2317Level(k) >= 2)!
    expect(isR8D2317(hit)).toBe(true)
    expect(isR8D2317('nope')).toBe(false)
  })

  it('r8d2317Line 含文字', () => {
    const key = Object.keys(R8D2317)[0]
    expect(r8d2317Line(key)).toContain(r8d2317Of(key)!.text)
  })
})
