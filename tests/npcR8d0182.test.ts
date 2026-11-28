import { describe, it, expect } from 'vitest'
import { R8D0182, r8d0182Of, r8d0182Line, r8d0182Level, isR8D0182, r8d0182Ids } from '../shared/social/npcR8d0182'

describe('NPC 周到感', () => {
  it('每人都有周到感记录', () => {
    for (const key of Object.keys(R8D0182)) {
      const v = r8d0182Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0182Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0182)[0]
    const v = r8d0182Of(key)!
    v.text = '污染'
    expect(r8d0182Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0182Of(bad)).toBeNull()
      expect(r8d0182Line(bad)).toBe('')
      expect(r8d0182Level(bad)).toBe(0)
      expect(isR8D0182(bad)).toBe(false)
    }
  })

  it('r8d0182Ids 与表键一致', () => {
    expect(r8d0182Ids()).toEqual(Object.keys(R8D0182))
  })

  it('r8d0182Level / isR8D0182 一致', () => {
    for (const key of Object.keys(R8D0182)) expect(r8d0182Level(key)).toBe(r8d0182Of(key)!.level)
    const hit = Object.keys(R8D0182).find((k) => r8d0182Level(k) >= 2)!
    expect(isR8D0182(hit)).toBe(true)
    expect(isR8D0182('nope')).toBe(false)
  })

  it('r8d0182Line 含文字', () => {
    const key = Object.keys(R8D0182)[0]
    expect(r8d0182Line(key)).toContain(r8d0182Of(key)!.text)
  })
})
