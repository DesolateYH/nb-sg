import { describe, it, expect } from 'vitest'
import { R8D2302, r8d2302Of, r8d2302Line, r8d2302Level, isR8D2302, r8d2302Ids } from '../shared/social/npcR8d2302'

describe('NPC 睿智魂', () => {
  it('每人都有睿智魂记录', () => {
    for (const key of Object.keys(R8D2302)) {
      const v = r8d2302Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2302Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2302)[0]
    const v = r8d2302Of(key)!
    v.text = '污染'
    expect(r8d2302Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2302Of(bad)).toBeNull()
      expect(r8d2302Line(bad)).toBe('')
      expect(r8d2302Level(bad)).toBe(0)
      expect(isR8D2302(bad)).toBe(false)
    }
  })

  it('r8d2302Ids 与表键一致', () => {
    expect(r8d2302Ids()).toEqual(Object.keys(R8D2302))
  })

  it('r8d2302Level / isR8D2302 一致', () => {
    for (const key of Object.keys(R8D2302)) expect(r8d2302Level(key)).toBe(r8d2302Of(key)!.level)
    const hit = Object.keys(R8D2302).find((k) => r8d2302Level(k) >= 2)!
    expect(isR8D2302(hit)).toBe(true)
    expect(isR8D2302('nope')).toBe(false)
  })

  it('r8d2302Line 含文字', () => {
    const key = Object.keys(R8D2302)[0]
    expect(r8d2302Line(key)).toContain(r8d2302Of(key)!.text)
  })
})
