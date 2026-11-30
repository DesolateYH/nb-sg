import { describe, it, expect } from 'vitest'
import { R8D1025, r8d1025Of, r8d1025Line, r8d1025Level, isR8D1025, r8d1025Ids } from '../shared/social/npcR8d1025'

describe('NPC 耐心志', () => {
  it('每人都有耐心志记录', () => {
    for (const key of Object.keys(R8D1025)) {
      const v = r8d1025Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1025Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1025)[0]
    const v = r8d1025Of(key)!
    v.text = '污染'
    expect(r8d1025Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1025Of(bad)).toBeNull()
      expect(r8d1025Line(bad)).toBe('')
      expect(r8d1025Level(bad)).toBe(0)
      expect(isR8D1025(bad)).toBe(false)
    }
  })

  it('r8d1025Ids 与表键一致', () => {
    expect(r8d1025Ids()).toEqual(Object.keys(R8D1025))
  })

  it('r8d1025Level / isR8D1025 一致', () => {
    for (const key of Object.keys(R8D1025)) expect(r8d1025Level(key)).toBe(r8d1025Of(key)!.level)
    const hit = Object.keys(R8D1025).find((k) => r8d1025Level(k) >= 5)!
    expect(isR8D1025(hit)).toBe(true)
    expect(isR8D1025('nope')).toBe(false)
  })

  it('r8d1025Line 含文字', () => {
    const key = Object.keys(R8D1025)[0]
    expect(r8d1025Line(key)).toContain(r8d1025Of(key)!.text)
  })
})
