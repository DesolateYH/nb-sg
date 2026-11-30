import { describe, it, expect } from 'vitest'
import { R8D2053, r8d2053Of, r8d2053Line, r8d2053Level, isR8D2053, r8d2053Ids } from '../shared/social/npcR8d2053'

describe('NPC 刚直风', () => {
  it('每人都有刚直风记录', () => {
    for (const key of Object.keys(R8D2053)) {
      const v = r8d2053Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2053Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2053)[0]
    const v = r8d2053Of(key)!
    v.text = '污染'
    expect(r8d2053Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2053Of(bad)).toBeNull()
      expect(r8d2053Line(bad)).toBe('')
      expect(r8d2053Level(bad)).toBe(0)
      expect(isR8D2053(bad)).toBe(false)
    }
  })

  it('r8d2053Ids 与表键一致', () => {
    expect(r8d2053Ids()).toEqual(Object.keys(R8D2053))
  })

  it('r8d2053Level / isR8D2053 一致', () => {
    for (const key of Object.keys(R8D2053)) expect(r8d2053Level(key)).toBe(r8d2053Of(key)!.level)
    const hit = Object.keys(R8D2053).find((k) => r8d2053Level(k) >= 3)!
    expect(isR8D2053(hit)).toBe(true)
    expect(isR8D2053('nope')).toBe(false)
  })

  it('r8d2053Line 含文字', () => {
    const key = Object.keys(R8D2053)[0]
    expect(r8d2053Line(key)).toContain(r8d2053Of(key)!.text)
  })
})
