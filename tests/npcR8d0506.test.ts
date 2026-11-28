import { describe, it, expect } from 'vitest'
import { R8D0506, r8d0506Of, r8d0506Line, r8d0506Level, isR8D0506, r8d0506Ids } from '../shared/social/npcR8d0506'

describe('NPC 果敢神', () => {
  it('每人都有果敢神记录', () => {
    for (const key of Object.keys(R8D0506)) {
      const v = r8d0506Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0506Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0506)[0]
    const v = r8d0506Of(key)!
    v.text = '污染'
    expect(r8d0506Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0506Of(bad)).toBeNull()
      expect(r8d0506Line(bad)).toBe('')
      expect(r8d0506Level(bad)).toBe(0)
      expect(isR8D0506(bad)).toBe(false)
    }
  })

  it('r8d0506Ids 与表键一致', () => {
    expect(r8d0506Ids()).toEqual(Object.keys(R8D0506))
  })

  it('r8d0506Level / isR8D0506 一致', () => {
    for (const key of Object.keys(R8D0506)) expect(r8d0506Level(key)).toBe(r8d0506Of(key)!.level)
    const hit = Object.keys(R8D0506).find((k) => r8d0506Level(k) >= 1)!
    expect(isR8D0506(hit)).toBe(true)
    expect(isR8D0506('nope')).toBe(false)
  })

  it('r8d0506Line 含文字', () => {
    const key = Object.keys(R8D0506)[0]
    expect(r8d0506Line(key)).toContain(r8d0506Of(key)!.text)
  })
})
