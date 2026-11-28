import { describe, it, expect } from 'vitest'
import { R8D0125, r8d0125Of, r8d0125Line, r8d0125Level, isR8D0125, r8d0125Ids } from '../shared/social/npcR8d0125'

describe('NPC 耐心感', () => {
  it('每人都有耐心感记录', () => {
    for (const key of Object.keys(R8D0125)) {
      const v = r8d0125Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0125Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0125)[0]
    const v = r8d0125Of(key)!
    v.text = '污染'
    expect(r8d0125Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0125Of(bad)).toBeNull()
      expect(r8d0125Line(bad)).toBe('')
      expect(r8d0125Level(bad)).toBe(0)
      expect(isR8D0125(bad)).toBe(false)
    }
  })

  it('r8d0125Ids 与表键一致', () => {
    expect(r8d0125Ids()).toEqual(Object.keys(R8D0125))
  })

  it('r8d0125Level / isR8D0125 一致', () => {
    for (const key of Object.keys(R8D0125)) expect(r8d0125Level(key)).toBe(r8d0125Of(key)!.level)
    const hit = Object.keys(R8D0125).find((k) => r8d0125Level(k) >= 5)!
    expect(isR8D0125(hit)).toBe(true)
    expect(isR8D0125('nope')).toBe(false)
  })

  it('r8d0125Line 含文字', () => {
    const key = Object.keys(R8D0125)[0]
    expect(r8d0125Line(key)).toContain(r8d0125Of(key)!.text)
  })
})
