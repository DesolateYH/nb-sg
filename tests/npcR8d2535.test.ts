import { describe, it, expect } from 'vitest'
import { R8D2535, r8d2535Of, r8d2535Line, r8d2535Level, isR8D2535, r8d2535Ids } from '../shared/social/npcR8d2535'

describe('NPC 豁达锐', () => {
  it('每人都有豁达锐记录', () => {
    for (const key of Object.keys(R8D2535)) {
      const v = r8d2535Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2535Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2535)[0]
    const v = r8d2535Of(key)!
    v.text = '污染'
    expect(r8d2535Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2535Of(bad)).toBeNull()
      expect(r8d2535Line(bad)).toBe('')
      expect(r8d2535Level(bad)).toBe(0)
      expect(isR8D2535(bad)).toBe(false)
    }
  })

  it('r8d2535Ids 与表键一致', () => {
    expect(r8d2535Ids()).toEqual(Object.keys(R8D2535))
  })

  it('r8d2535Level / isR8D2535 一致', () => {
    for (const key of Object.keys(R8D2535)) expect(r8d2535Level(key)).toBe(r8d2535Of(key)!.level)
    const hit = Object.keys(R8D2535).find((k) => r8d2535Level(k) >= 5)!
    expect(isR8D2535(hit)).toBe(true)
    expect(isR8D2535('nope')).toBe(false)
  })

  it('r8d2535Line 含文字', () => {
    const key = Object.keys(R8D2535)[0]
    expect(r8d2535Line(key)).toContain(r8d2535Of(key)!.text)
  })
})
