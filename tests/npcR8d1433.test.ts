import { describe, it, expect } from 'vitest'
import { R8D1433, r8d1433Of, r8d1433Line, r8d1433Level, isR8D1433, r8d1433Ids } from '../shared/social/npcR8d1433'

describe('NPC 开朗思', () => {
  it('每人都有开朗思记录', () => {
    for (const key of Object.keys(R8D1433)) {
      const v = r8d1433Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1433Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1433)[0]
    const v = r8d1433Of(key)!
    v.text = '污染'
    expect(r8d1433Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1433Of(bad)).toBeNull()
      expect(r8d1433Line(bad)).toBe('')
      expect(r8d1433Level(bad)).toBe(0)
      expect(isR8D1433(bad)).toBe(false)
    }
  })

  it('r8d1433Ids 与表键一致', () => {
    expect(r8d1433Ids()).toEqual(Object.keys(R8D1433))
  })

  it('r8d1433Level / isR8D1433 一致', () => {
    for (const key of Object.keys(R8D1433)) expect(r8d1433Level(key)).toBe(r8d1433Of(key)!.level)
    const hit = Object.keys(R8D1433).find((k) => r8d1433Level(k) >= 3)!
    expect(isR8D1433(hit)).toBe(true)
    expect(isR8D1433('nope')).toBe(false)
  })

  it('r8d1433Line 含文字', () => {
    const key = Object.keys(R8D1433)[0]
    expect(r8d1433Line(key)).toContain(r8d1433Of(key)!.text)
  })
})
