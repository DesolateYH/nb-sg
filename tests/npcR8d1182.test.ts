import { describe, it, expect } from 'vitest'
import { R8D1182, r8d1182Of, r8d1182Line, r8d1182Level, isR8D1182, r8d1182Ids } from '../shared/social/npcR8d1182'

describe('NPC 周到情', () => {
  it('每人都有周到情记录', () => {
    for (const key of Object.keys(R8D1182)) {
      const v = r8d1182Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1182Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1182)[0]
    const v = r8d1182Of(key)!
    v.text = '污染'
    expect(r8d1182Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1182Of(bad)).toBeNull()
      expect(r8d1182Line(bad)).toBe('')
      expect(r8d1182Level(bad)).toBe(0)
      expect(isR8D1182(bad)).toBe(false)
    }
  })

  it('r8d1182Ids 与表键一致', () => {
    expect(r8d1182Ids()).toEqual(Object.keys(R8D1182))
  })

  it('r8d1182Level / isR8D1182 一致', () => {
    for (const key of Object.keys(R8D1182)) expect(r8d1182Level(key)).toBe(r8d1182Of(key)!.level)
    const hit = Object.keys(R8D1182).find((k) => r8d1182Level(k) >= 2)!
    expect(isR8D1182(hit)).toBe(true)
    expect(isR8D1182('nope')).toBe(false)
  })

  it('r8d1182Line 含文字', () => {
    const key = Object.keys(R8D1182)[0]
    expect(r8d1182Line(key)).toContain(r8d1182Of(key)!.text)
  })
})
