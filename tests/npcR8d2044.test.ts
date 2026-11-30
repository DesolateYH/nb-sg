import { describe, it, expect } from 'vitest'
import { R8D2044, r8d2044Of, r8d2044Line, r8d2044Level, isR8D2044, r8d2044Ids } from '../shared/social/npcR8d2044'

describe('NPC 小心风', () => {
  it('每人都有小心风记录', () => {
    for (const key of Object.keys(R8D2044)) {
      const v = r8d2044Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2044Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2044)[0]
    const v = r8d2044Of(key)!
    v.text = '污染'
    expect(r8d2044Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2044Of(bad)).toBeNull()
      expect(r8d2044Line(bad)).toBe('')
      expect(r8d2044Level(bad)).toBe(0)
      expect(isR8D2044(bad)).toBe(false)
    }
  })

  it('r8d2044Ids 与表键一致', () => {
    expect(r8d2044Ids()).toEqual(Object.keys(R8D2044))
  })

  it('r8d2044Level / isR8D2044 一致', () => {
    for (const key of Object.keys(R8D2044)) expect(r8d2044Level(key)).toBe(r8d2044Of(key)!.level)
    const hit = Object.keys(R8D2044).find((k) => r8d2044Level(k) >= 4)!
    expect(isR8D2044(hit)).toBe(true)
    expect(isR8D2044('nope')).toBe(false)
  })

  it('r8d2044Line 含文字', () => {
    const key = Object.keys(R8D2044)[0]
    expect(r8d2044Line(key)).toContain(r8d2044Of(key)!.text)
  })
})
