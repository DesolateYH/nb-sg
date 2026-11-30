import { describe, it, expect } from 'vitest'
import { R8D2025, r8d2025Of, r8d2025Line, r8d2025Level, isR8D2025, r8d2025Ids } from '../shared/social/npcR8d2025'

describe('NPC 耐心风', () => {
  it('每人都有耐心风记录', () => {
    for (const key of Object.keys(R8D2025)) {
      const v = r8d2025Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2025Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2025)[0]
    const v = r8d2025Of(key)!
    v.text = '污染'
    expect(r8d2025Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2025Of(bad)).toBeNull()
      expect(r8d2025Line(bad)).toBe('')
      expect(r8d2025Level(bad)).toBe(0)
      expect(isR8D2025(bad)).toBe(false)
    }
  })

  it('r8d2025Ids 与表键一致', () => {
    expect(r8d2025Ids()).toEqual(Object.keys(R8D2025))
  })

  it('r8d2025Level / isR8D2025 一致', () => {
    for (const key of Object.keys(R8D2025)) expect(r8d2025Level(key)).toBe(r8d2025Of(key)!.level)
    const hit = Object.keys(R8D2025).find((k) => r8d2025Level(k) >= 5)!
    expect(isR8D2025(hit)).toBe(true)
    expect(isR8D2025('nope')).toBe(false)
  })

  it('r8d2025Line 含文字', () => {
    const key = Object.keys(R8D2025)[0]
    expect(r8d2025Line(key)).toContain(r8d2025Of(key)!.text)
  })
})
