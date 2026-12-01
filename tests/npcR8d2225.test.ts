import { describe, it, expect } from 'vitest'
import { R8D2225, r8d2225Of, r8d2225Line, r8d2225Level, isR8D2225, r8d2225Ids } from '../shared/social/npcR8d2225'

describe('NPC 耐心态', () => {
  it('每人都有耐心态记录', () => {
    for (const key of Object.keys(R8D2225)) {
      const v = r8d2225Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2225Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2225)[0]
    const v = r8d2225Of(key)!
    v.text = '污染'
    expect(r8d2225Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2225Of(bad)).toBeNull()
      expect(r8d2225Line(bad)).toBe('')
      expect(r8d2225Level(bad)).toBe(0)
      expect(isR8D2225(bad)).toBe(false)
    }
  })

  it('r8d2225Ids 与表键一致', () => {
    expect(r8d2225Ids()).toEqual(Object.keys(R8D2225))
  })

  it('r8d2225Level / isR8D2225 一致', () => {
    for (const key of Object.keys(R8D2225)) expect(r8d2225Level(key)).toBe(r8d2225Of(key)!.level)
    const hit = Object.keys(R8D2225).find((k) => r8d2225Level(k) >= 5)!
    expect(isR8D2225(hit)).toBe(true)
    expect(isR8D2225('nope')).toBe(false)
  })

  it('r8d2225Line 含文字', () => {
    const key = Object.keys(R8D2225)[0]
    expect(r8d2225Line(key)).toContain(r8d2225Of(key)!.text)
  })
})
