import { describe, it, expect } from 'vitest'
import { R8D1317, r8d1317Of, r8d1317Line, r8d1317Level, isR8D1317, r8d1317Ids } from '../shared/social/npcR8d1317'

describe('NPC 执着念', () => {
  it('每人都有执着念记录', () => {
    for (const key of Object.keys(R8D1317)) {
      const v = r8d1317Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1317Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1317)[0]
    const v = r8d1317Of(key)!
    v.text = '污染'
    expect(r8d1317Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1317Of(bad)).toBeNull()
      expect(r8d1317Line(bad)).toBe('')
      expect(r8d1317Level(bad)).toBe(0)
      expect(isR8D1317(bad)).toBe(false)
    }
  })

  it('r8d1317Ids 与表键一致', () => {
    expect(r8d1317Ids()).toEqual(Object.keys(R8D1317))
  })

  it('r8d1317Level / isR8D1317 一致', () => {
    for (const key of Object.keys(R8D1317)) expect(r8d1317Level(key)).toBe(r8d1317Of(key)!.level)
    const hit = Object.keys(R8D1317).find((k) => r8d1317Level(k) >= 2)!
    expect(isR8D1317(hit)).toBe(true)
    expect(isR8D1317('nope')).toBe(false)
  })

  it('r8d1317Line 含文字', () => {
    const key = Object.keys(R8D1317)[0]
    expect(r8d1317Line(key)).toContain(r8d1317Of(key)!.text)
  })
})
