import { describe, it, expect } from 'vitest'
import { R8D1672, r8d1672Of, r8d1672Line, r8d1672Level, isR8D1672, r8d1672Ids } from '../shared/social/npcR8d1672'

describe('NPC 豪爽识', () => {
  it('每人都有豪爽识记录', () => {
    for (const key of Object.keys(R8D1672)) {
      const v = r8d1672Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1672Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1672)[0]
    const v = r8d1672Of(key)!
    v.text = '污染'
    expect(r8d1672Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1672Of(bad)).toBeNull()
      expect(r8d1672Line(bad)).toBe('')
      expect(r8d1672Level(bad)).toBe(0)
      expect(isR8D1672(bad)).toBe(false)
    }
  })

  it('r8d1672Ids 与表键一致', () => {
    expect(r8d1672Ids()).toEqual(Object.keys(R8D1672))
  })

  it('r8d1672Level / isR8D1672 一致', () => {
    for (const key of Object.keys(R8D1672)) expect(r8d1672Level(key)).toBe(r8d1672Of(key)!.level)
    const hit = Object.keys(R8D1672).find((k) => r8d1672Level(k) >= 2)!
    expect(isR8D1672(hit)).toBe(true)
    expect(isR8D1672('nope')).toBe(false)
  })

  it('r8d1672Line 含文字', () => {
    const key = Object.keys(R8D1672)[0]
    expect(r8d1672Line(key)).toContain(r8d1672Of(key)!.text)
  })
})
