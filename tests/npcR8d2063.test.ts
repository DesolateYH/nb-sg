import { describe, it, expect } from 'vitest'
import { R8D2063, r8d2063Of, r8d2063Line, r8d2063Level, isR8D2063, r8d2063Ids } from '../shared/social/npcR8d2063'

describe('NPC 风趣风', () => {
  it('每人都有风趣风记录', () => {
    for (const key of Object.keys(R8D2063)) {
      const v = r8d2063Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2063Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2063)[0]
    const v = r8d2063Of(key)!
    v.text = '污染'
    expect(r8d2063Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2063Of(bad)).toBeNull()
      expect(r8d2063Line(bad)).toBe('')
      expect(r8d2063Level(bad)).toBe(0)
      expect(isR8D2063(bad)).toBe(false)
    }
  })

  it('r8d2063Ids 与表键一致', () => {
    expect(r8d2063Ids()).toEqual(Object.keys(R8D2063))
  })

  it('r8d2063Level / isR8D2063 一致', () => {
    for (const key of Object.keys(R8D2063)) expect(r8d2063Level(key)).toBe(r8d2063Of(key)!.level)
    const hit = Object.keys(R8D2063).find((k) => r8d2063Level(k) >= 3)!
    expect(isR8D2063(hit)).toBe(true)
    expect(isR8D2063('nope')).toBe(false)
  })

  it('r8d2063Line 含文字', () => {
    const key = Object.keys(R8D2063)[0]
    expect(r8d2063Line(key)).toContain(r8d2063Of(key)!.text)
  })
})
