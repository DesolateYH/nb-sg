import { describe, it, expect } from 'vitest'
import { R8D2113, r8d2113Of, r8d2113Line, r8d2113Level, isR8D2113, r8d2113Ids } from '../shared/social/npcR8d2113'

describe('NPC 果断姿', () => {
  it('每人都有果断姿记录', () => {
    for (const key of Object.keys(R8D2113)) {
      const v = r8d2113Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2113Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2113)[0]
    const v = r8d2113Of(key)!
    v.text = '污染'
    expect(r8d2113Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2113Of(bad)).toBeNull()
      expect(r8d2113Line(bad)).toBe('')
      expect(r8d2113Level(bad)).toBe(0)
      expect(isR8D2113(bad)).toBe(false)
    }
  })

  it('r8d2113Ids 与表键一致', () => {
    expect(r8d2113Ids()).toEqual(Object.keys(R8D2113))
  })

  it('r8d2113Level / isR8D2113 一致', () => {
    for (const key of Object.keys(R8D2113)) expect(r8d2113Level(key)).toBe(r8d2113Of(key)!.level)
    const hit = Object.keys(R8D2113).find((k) => r8d2113Level(k) >= 3)!
    expect(isR8D2113(hit)).toBe(true)
    expect(isR8D2113('nope')).toBe(false)
  })

  it('r8d2113Line 含文字', () => {
    const key = Object.keys(R8D2113)[0]
    expect(r8d2113Line(key)).toContain(r8d2113Of(key)!.text)
  })
})
