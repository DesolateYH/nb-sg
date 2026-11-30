import { describe, it, expect } from 'vitest'
import { R8D2023, r8d2023Of, r8d2023Line, r8d2023Level, isR8D2023, r8d2023Ids } from '../shared/social/npcR8d2023'

describe('NPC 细致风', () => {
  it('每人都有细致风记录', () => {
    for (const key of Object.keys(R8D2023)) {
      const v = r8d2023Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2023Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2023)[0]
    const v = r8d2023Of(key)!
    v.text = '污染'
    expect(r8d2023Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2023Of(bad)).toBeNull()
      expect(r8d2023Line(bad)).toBe('')
      expect(r8d2023Level(bad)).toBe(0)
      expect(isR8D2023(bad)).toBe(false)
    }
  })

  it('r8d2023Ids 与表键一致', () => {
    expect(r8d2023Ids()).toEqual(Object.keys(R8D2023))
  })

  it('r8d2023Level / isR8D2023 一致', () => {
    for (const key of Object.keys(R8D2023)) expect(r8d2023Level(key)).toBe(r8d2023Of(key)!.level)
    const hit = Object.keys(R8D2023).find((k) => r8d2023Level(k) >= 3)!
    expect(isR8D2023(hit)).toBe(true)
    expect(isR8D2023('nope')).toBe(false)
  })

  it('r8d2023Line 含文字', () => {
    const key = Object.keys(R8D2023)[0]
    expect(r8d2023Line(key)).toContain(r8d2023Of(key)!.text)
  })
})
