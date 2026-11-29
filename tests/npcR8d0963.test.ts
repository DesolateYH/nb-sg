import { describe, it, expect } from 'vitest'
import { R8D0963, r8d0963Of, r8d0963Line, r8d0963Level, isR8D0963, r8d0963Ids } from '../shared/social/npcR8d0963'

describe('NPC 风趣锋', () => {
  it('每人都有风趣锋记录', () => {
    for (const key of Object.keys(R8D0963)) {
      const v = r8d0963Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0963Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0963)[0]
    const v = r8d0963Of(key)!
    v.text = '污染'
    expect(r8d0963Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0963Of(bad)).toBeNull()
      expect(r8d0963Line(bad)).toBe('')
      expect(r8d0963Level(bad)).toBe(0)
      expect(isR8D0963(bad)).toBe(false)
    }
  })

  it('r8d0963Ids 与表键一致', () => {
    expect(r8d0963Ids()).toEqual(Object.keys(R8D0963))
  })

  it('r8d0963Level / isR8D0963 一致', () => {
    for (const key of Object.keys(R8D0963)) expect(r8d0963Level(key)).toBe(r8d0963Of(key)!.level)
    const hit = Object.keys(R8D0963).find((k) => r8d0963Level(k) >= 3)!
    expect(isR8D0963(hit)).toBe(true)
    expect(isR8D0963('nope')).toBe(false)
  })

  it('r8d0963Line 含文字', () => {
    const key = Object.keys(R8D0963)[0]
    expect(r8d0963Line(key)).toContain(r8d0963Of(key)!.text)
  })
})
