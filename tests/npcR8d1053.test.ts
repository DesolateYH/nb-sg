import { describe, it, expect } from 'vitest'
import { R8D1053, r8d1053Of, r8d1053Line, r8d1053Level, isR8D1053, r8d1053Ids } from '../shared/social/npcR8d1053'

describe('NPC 刚直志', () => {
  it('每人都有刚直志记录', () => {
    for (const key of Object.keys(R8D1053)) {
      const v = r8d1053Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1053Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1053)[0]
    const v = r8d1053Of(key)!
    v.text = '污染'
    expect(r8d1053Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1053Of(bad)).toBeNull()
      expect(r8d1053Line(bad)).toBe('')
      expect(r8d1053Level(bad)).toBe(0)
      expect(isR8D1053(bad)).toBe(false)
    }
  })

  it('r8d1053Ids 与表键一致', () => {
    expect(r8d1053Ids()).toEqual(Object.keys(R8D1053))
  })

  it('r8d1053Level / isR8D1053 一致', () => {
    for (const key of Object.keys(R8D1053)) expect(r8d1053Level(key)).toBe(r8d1053Of(key)!.level)
    const hit = Object.keys(R8D1053).find((k) => r8d1053Level(k) >= 3)!
    expect(isR8D1053(hit)).toBe(true)
    expect(isR8D1053('nope')).toBe(false)
  })

  it('r8d1053Line 含文字', () => {
    const key = Object.keys(R8D1053)[0]
    expect(r8d1053Line(key)).toContain(r8d1053Of(key)!.text)
  })
})
