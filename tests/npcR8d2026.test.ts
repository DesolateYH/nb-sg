import { describe, it, expect } from 'vitest'
import { R8D2026, r8d2026Of, r8d2026Line, r8d2026Level, isR8D2026, r8d2026Ids } from '../shared/social/npcR8d2026'

describe('NPC 踏实风', () => {
  it('每人都有踏实风记录', () => {
    for (const key of Object.keys(R8D2026)) {
      const v = r8d2026Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2026Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2026)[0]
    const v = r8d2026Of(key)!
    v.text = '污染'
    expect(r8d2026Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2026Of(bad)).toBeNull()
      expect(r8d2026Line(bad)).toBe('')
      expect(r8d2026Level(bad)).toBe(0)
      expect(isR8D2026(bad)).toBe(false)
    }
  })

  it('r8d2026Ids 与表键一致', () => {
    expect(r8d2026Ids()).toEqual(Object.keys(R8D2026))
  })

  it('r8d2026Level / isR8D2026 一致', () => {
    for (const key of Object.keys(R8D2026)) expect(r8d2026Level(key)).toBe(r8d2026Of(key)!.level)
    const hit = Object.keys(R8D2026).find((k) => r8d2026Level(k) >= 1)!
    expect(isR8D2026(hit)).toBe(true)
    expect(isR8D2026('nope')).toBe(false)
  })

  it('r8d2026Line 含文字', () => {
    const key = Object.keys(R8D2026)[0]
    expect(r8d2026Line(key)).toContain(r8d2026Of(key)!.text)
  })
})
