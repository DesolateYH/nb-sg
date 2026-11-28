import { describe, it, expect } from 'vitest'
import { R8D0025, r8d0025Of, r8d0025Line, r8d0025Level, isR8D0025, r8d0025Ids } from '../shared/social/npcR8d0025'

describe('NPC 耐心度', () => {
  it('每人都有耐心度记录', () => {
    for (const key of Object.keys(R8D0025)) {
      const v = r8d0025Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0025Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0025)[0]
    const v = r8d0025Of(key)!
    v.text = '污染'
    expect(r8d0025Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0025Of(bad)).toBeNull()
      expect(r8d0025Line(bad)).toBe('')
      expect(r8d0025Level(bad)).toBe(0)
      expect(isR8D0025(bad)).toBe(false)
    }
  })

  it('r8d0025Ids 与表键一致', () => {
    expect(r8d0025Ids()).toEqual(Object.keys(R8D0025))
  })

  it('r8d0025Level / isR8D0025 一致', () => {
    for (const key of Object.keys(R8D0025)) expect(r8d0025Level(key)).toBe(r8d0025Of(key)!.level)
    const hit = Object.keys(R8D0025).find((k) => r8d0025Level(k) >= 5)!
    expect(isR8D0025(hit)).toBe(true)
    expect(isR8D0025('nope')).toBe(false)
  })

  it('r8d0025Line 含文字', () => {
    const key = Object.keys(R8D0025)[0]
    expect(r8d0025Line(key)).toContain(r8d0025Of(key)!.text)
  })
})
