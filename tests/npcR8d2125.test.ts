import { describe, it, expect } from 'vitest'
import { R8D2125, r8d2125Of, r8d2125Line, r8d2125Level, isR8D2125, r8d2125Ids } from '../shared/social/npcR8d2125'

describe('NPC 耐心姿', () => {
  it('每人都有耐心姿记录', () => {
    for (const key of Object.keys(R8D2125)) {
      const v = r8d2125Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2125Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2125)[0]
    const v = r8d2125Of(key)!
    v.text = '污染'
    expect(r8d2125Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2125Of(bad)).toBeNull()
      expect(r8d2125Line(bad)).toBe('')
      expect(r8d2125Level(bad)).toBe(0)
      expect(isR8D2125(bad)).toBe(false)
    }
  })

  it('r8d2125Ids 与表键一致', () => {
    expect(r8d2125Ids()).toEqual(Object.keys(R8D2125))
  })

  it('r8d2125Level / isR8D2125 一致', () => {
    for (const key of Object.keys(R8D2125)) expect(r8d2125Level(key)).toBe(r8d2125Of(key)!.level)
    const hit = Object.keys(R8D2125).find((k) => r8d2125Level(k) >= 5)!
    expect(isR8D2125(hit)).toBe(true)
    expect(isR8D2125('nope')).toBe(false)
  })

  it('r8d2125Line 含文字', () => {
    const key = Object.keys(R8D2125)[0]
    expect(r8d2125Line(key)).toContain(r8d2125Of(key)!.text)
  })
})
