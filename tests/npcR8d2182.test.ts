import { describe, it, expect } from 'vitest'
import { R8D2182, r8d2182Of, r8d2182Line, r8d2182Level, isR8D2182, r8d2182Ids } from '../shared/social/npcR8d2182'

describe('NPC 周到姿', () => {
  it('每人都有周到姿记录', () => {
    for (const key of Object.keys(R8D2182)) {
      const v = r8d2182Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2182Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2182)[0]
    const v = r8d2182Of(key)!
    v.text = '污染'
    expect(r8d2182Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2182Of(bad)).toBeNull()
      expect(r8d2182Line(bad)).toBe('')
      expect(r8d2182Level(bad)).toBe(0)
      expect(isR8D2182(bad)).toBe(false)
    }
  })

  it('r8d2182Ids 与表键一致', () => {
    expect(r8d2182Ids()).toEqual(Object.keys(R8D2182))
  })

  it('r8d2182Level / isR8D2182 一致', () => {
    for (const key of Object.keys(R8D2182)) expect(r8d2182Level(key)).toBe(r8d2182Of(key)!.level)
    const hit = Object.keys(R8D2182).find((k) => r8d2182Level(k) >= 2)!
    expect(isR8D2182(hit)).toBe(true)
    expect(isR8D2182('nope')).toBe(false)
  })

  it('r8d2182Line 含文字', () => {
    const key = Object.keys(R8D2182)[0]
    expect(r8d2182Line(key)).toContain(r8d2182Of(key)!.text)
  })
})
