import { describe, it, expect } from 'vitest'
import { R8D2527, r8d2527Of, r8d2527Line, r8d2527Level, isR8D2527, r8d2527Ids } from '../shared/social/npcR8d2527'

describe('NPC 稳重锐', () => {
  it('每人都有稳重锐记录', () => {
    for (const key of Object.keys(R8D2527)) {
      const v = r8d2527Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2527Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2527)[0]
    const v = r8d2527Of(key)!
    v.text = '污染'
    expect(r8d2527Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2527Of(bad)).toBeNull()
      expect(r8d2527Line(bad)).toBe('')
      expect(r8d2527Level(bad)).toBe(0)
      expect(isR8D2527(bad)).toBe(false)
    }
  })

  it('r8d2527Ids 与表键一致', () => {
    expect(r8d2527Ids()).toEqual(Object.keys(R8D2527))
  })

  it('r8d2527Level / isR8D2527 一致', () => {
    for (const key of Object.keys(R8D2527)) expect(r8d2527Level(key)).toBe(r8d2527Of(key)!.level)
    const hit = Object.keys(R8D2527).find((k) => r8d2527Level(k) >= 2)!
    expect(isR8D2527(hit)).toBe(true)
    expect(isR8D2527('nope')).toBe(false)
  })

  it('r8d2527Line 含文字', () => {
    const key = Object.keys(R8D2527)[0]
    expect(r8d2527Line(key)).toContain(r8d2527Of(key)!.text)
  })
})
