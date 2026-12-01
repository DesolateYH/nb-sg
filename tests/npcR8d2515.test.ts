import { describe, it, expect } from 'vitest'
import { R8D2515, r8d2515Of, r8d2515Line, r8d2515Level, isR8D2515, r8d2515Ids } from '../shared/social/npcR8d2515'

describe('NPC 刚强锐', () => {
  it('每人都有刚强锐记录', () => {
    for (const key of Object.keys(R8D2515)) {
      const v = r8d2515Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2515Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2515)[0]
    const v = r8d2515Of(key)!
    v.text = '污染'
    expect(r8d2515Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2515Of(bad)).toBeNull()
      expect(r8d2515Line(bad)).toBe('')
      expect(r8d2515Level(bad)).toBe(0)
      expect(isR8D2515(bad)).toBe(false)
    }
  })

  it('r8d2515Ids 与表键一致', () => {
    expect(r8d2515Ids()).toEqual(Object.keys(R8D2515))
  })

  it('r8d2515Level / isR8D2515 一致', () => {
    for (const key of Object.keys(R8D2515)) expect(r8d2515Level(key)).toBe(r8d2515Of(key)!.level)
    const hit = Object.keys(R8D2515).find((k) => r8d2515Level(k) >= 5)!
    expect(isR8D2515(hit)).toBe(true)
    expect(isR8D2515('nope')).toBe(false)
  })

  it('r8d2515Line 含文字', () => {
    const key = Object.keys(R8D2515)[0]
    expect(r8d2515Line(key)).toContain(r8d2515Of(key)!.text)
  })
})
