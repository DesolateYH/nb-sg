import { describe, it, expect } from 'vitest'
import { R8D0053, r8d0053Of, r8d0053Line, r8d0053Level, isR8D0053, r8d0053Ids } from '../shared/social/npcR8d0053'

describe('NPC 刚直度', () => {
  it('每人都有刚直度记录', () => {
    for (const key of Object.keys(R8D0053)) {
      const v = r8d0053Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0053Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0053)[0]
    const v = r8d0053Of(key)!
    v.text = '污染'
    expect(r8d0053Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0053Of(bad)).toBeNull()
      expect(r8d0053Line(bad)).toBe('')
      expect(r8d0053Level(bad)).toBe(0)
      expect(isR8D0053(bad)).toBe(false)
    }
  })

  it('r8d0053Ids 与表键一致', () => {
    expect(r8d0053Ids()).toEqual(Object.keys(R8D0053))
  })

  it('r8d0053Level / isR8D0053 一致', () => {
    for (const key of Object.keys(R8D0053)) expect(r8d0053Level(key)).toBe(r8d0053Of(key)!.level)
    const hit = Object.keys(R8D0053).find((k) => r8d0053Level(k) >= 3)!
    expect(isR8D0053(hit)).toBe(true)
    expect(isR8D0053('nope')).toBe(false)
  })

  it('r8d0053Line 含文字', () => {
    const key = Object.keys(R8D0053)[0]
    expect(r8d0053Line(key)).toContain(r8d0053Of(key)!.text)
  })
})
