import { describe, it, expect } from 'vitest'
import { R8D1631, r8d1631Of, r8d1631Line, r8d1631Level, isR8D1631, r8d1631Ids } from '../shared/social/npcR8d1631'

describe('NPC 热忱识', () => {
  it('每人都有热忱识记录', () => {
    for (const key of Object.keys(R8D1631)) {
      const v = r8d1631Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1631Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1631)[0]
    const v = r8d1631Of(key)!
    v.text = '污染'
    expect(r8d1631Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1631Of(bad)).toBeNull()
      expect(r8d1631Line(bad)).toBe('')
      expect(r8d1631Level(bad)).toBe(0)
      expect(isR8D1631(bad)).toBe(false)
    }
  })

  it('r8d1631Ids 与表键一致', () => {
    expect(r8d1631Ids()).toEqual(Object.keys(R8D1631))
  })

  it('r8d1631Level / isR8D1631 一致', () => {
    for (const key of Object.keys(R8D1631)) expect(r8d1631Level(key)).toBe(r8d1631Of(key)!.level)
    const hit = Object.keys(R8D1631).find((k) => r8d1631Level(k) >= 1)!
    expect(isR8D1631(hit)).toBe(true)
    expect(isR8D1631('nope')).toBe(false)
  })

  it('r8d1631Line 含文字', () => {
    const key = Object.keys(R8D1631)[0]
    expect(r8d1631Line(key)).toContain(r8d1631Of(key)!.text)
  })
})
