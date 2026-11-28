import { describe, it, expect } from 'vitest'
import { R8D0438, r8d0438Of, r8d0438Line, r8d0438Level, isR8D0438, r8d0438Ids } from '../shared/social/npcR8d0438'

describe('NPC 和善气', () => {
  it('每人都有和善气记录', () => {
    for (const key of Object.keys(R8D0438)) {
      const v = r8d0438Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0438Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0438)[0]
    const v = r8d0438Of(key)!
    v.text = '污染'
    expect(r8d0438Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0438Of(bad)).toBeNull()
      expect(r8d0438Line(bad)).toBe('')
      expect(r8d0438Level(bad)).toBe(0)
      expect(isR8D0438(bad)).toBe(false)
    }
  })

  it('r8d0438Ids 与表键一致', () => {
    expect(r8d0438Ids()).toEqual(Object.keys(R8D0438))
  })

  it('r8d0438Level / isR8D0438 一致', () => {
    for (const key of Object.keys(R8D0438)) expect(r8d0438Level(key)).toBe(r8d0438Of(key)!.level)
    const hit = Object.keys(R8D0438).find((k) => r8d0438Level(k) >= 3)!
    expect(isR8D0438(hit)).toBe(true)
    expect(isR8D0438('nope')).toBe(false)
  })

  it('r8d0438Line 含文字', () => {
    const key = Object.keys(R8D0438)[0]
    expect(r8d0438Line(key)).toContain(r8d0438Of(key)!.text)
  })
})
