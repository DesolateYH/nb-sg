import { describe, it, expect } from 'vitest'
import { R8D1302, r8d1302Of, r8d1302Line, r8d1302Level, isR8D1302, r8d1302Ids } from '../shared/social/npcR8d1302'

describe('NPC 睿智念', () => {
  it('每人都有睿智念记录', () => {
    for (const key of Object.keys(R8D1302)) {
      const v = r8d1302Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1302Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1302)[0]
    const v = r8d1302Of(key)!
    v.text = '污染'
    expect(r8d1302Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1302Of(bad)).toBeNull()
      expect(r8d1302Line(bad)).toBe('')
      expect(r8d1302Level(bad)).toBe(0)
      expect(isR8D1302(bad)).toBe(false)
    }
  })

  it('r8d1302Ids 与表键一致', () => {
    expect(r8d1302Ids()).toEqual(Object.keys(R8D1302))
  })

  it('r8d1302Level / isR8D1302 一致', () => {
    for (const key of Object.keys(R8D1302)) expect(r8d1302Level(key)).toBe(r8d1302Of(key)!.level)
    const hit = Object.keys(R8D1302).find((k) => r8d1302Level(k) >= 2)!
    expect(isR8D1302(hit)).toBe(true)
    expect(isR8D1302('nope')).toBe(false)
  })

  it('r8d1302Line 含文字', () => {
    const key = Object.keys(R8D1302)[0]
    expect(r8d1302Line(key)).toContain(r8d1302Of(key)!.text)
  })
})
