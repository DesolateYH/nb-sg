import { describe, it, expect } from 'vitest'
import { R8D1535, r8d1535Of, r8d1535Line, r8d1535Level, isR8D1535, r8d1535Ids } from '../shared/social/npcR8d1535'

describe('NPC 豁达见', () => {
  it('每人都有豁达见记录', () => {
    for (const key of Object.keys(R8D1535)) {
      const v = r8d1535Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1535Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1535)[0]
    const v = r8d1535Of(key)!
    v.text = '污染'
    expect(r8d1535Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1535Of(bad)).toBeNull()
      expect(r8d1535Line(bad)).toBe('')
      expect(r8d1535Level(bad)).toBe(0)
      expect(isR8D1535(bad)).toBe(false)
    }
  })

  it('r8d1535Ids 与表键一致', () => {
    expect(r8d1535Ids()).toEqual(Object.keys(R8D1535))
  })

  it('r8d1535Level / isR8D1535 一致', () => {
    for (const key of Object.keys(R8D1535)) expect(r8d1535Level(key)).toBe(r8d1535Of(key)!.level)
    const hit = Object.keys(R8D1535).find((k) => r8d1535Level(k) >= 5)!
    expect(isR8D1535(hit)).toBe(true)
    expect(isR8D1535('nope')).toBe(false)
  })

  it('r8d1535Line 含文字', () => {
    const key = Object.keys(R8D1535)[0]
    expect(r8d1535Line(key)).toContain(r8d1535Of(key)!.text)
  })
})
