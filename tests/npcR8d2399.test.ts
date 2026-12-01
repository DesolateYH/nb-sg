import { describe, it, expect } from 'vitest'
import { R8D2399, r8d2399Of, r8d2399Line, r8d2399Level, isR8D2399, r8d2399Ids } from '../shared/social/npcR8d2399'

describe('NPC 机智魂', () => {
  it('每人都有机智魂记录', () => {
    for (const key of Object.keys(R8D2399)) {
      const v = r8d2399Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2399Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2399)[0]
    const v = r8d2399Of(key)!
    v.text = '污染'
    expect(r8d2399Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2399Of(bad)).toBeNull()
      expect(r8d2399Line(bad)).toBe('')
      expect(r8d2399Level(bad)).toBe(0)
      expect(isR8D2399(bad)).toBe(false)
    }
  })

  it('r8d2399Ids 与表键一致', () => {
    expect(r8d2399Ids()).toEqual(Object.keys(R8D2399))
  })

  it('r8d2399Level / isR8D2399 一致', () => {
    for (const key of Object.keys(R8D2399)) expect(r8d2399Level(key)).toBe(r8d2399Of(key)!.level)
    const hit = Object.keys(R8D2399).find((k) => r8d2399Level(k) >= 4)!
    expect(isR8D2399(hit)).toBe(true)
    expect(isR8D2399('nope')).toBe(false)
  })

  it('r8d2399Line 含文字', () => {
    const key = Object.keys(R8D2399)[0]
    expect(r8d2399Line(key)).toContain(r8d2399Of(key)!.text)
  })
})
