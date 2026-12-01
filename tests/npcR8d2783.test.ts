import { describe, it, expect } from 'vitest'
import { R8D2783, r8d2783Of, r8d2783Line, r8d2783Level, isR8D2783, r8d2783Ids } from '../shared/social/npcR8d2783'

describe('NPC 勤俭朗', () => {
  it('每人都有勤俭朗记录', () => {
    for (const key of Object.keys(R8D2783)) {
      const v = r8d2783Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2783Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2783)[0]
    const v = r8d2783Of(key)!
    v.text = '污染'
    expect(r8d2783Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2783Of(bad)).toBeNull()
      expect(r8d2783Line(bad)).toBe('')
      expect(r8d2783Level(bad)).toBe(0)
      expect(isR8D2783(bad)).toBe(false)
    }
  })

  it('r8d2783Ids 与表键一致', () => {
    expect(r8d2783Ids()).toEqual(Object.keys(R8D2783))
  })

  it('r8d2783Level / isR8D2783 一致', () => {
    for (const key of Object.keys(R8D2783)) expect(r8d2783Level(key)).toBe(r8d2783Of(key)!.level)
    const hit = Object.keys(R8D2783).find((k) => r8d2783Level(k) >= 3)!
    expect(isR8D2783(hit)).toBe(true)
    expect(isR8D2783('nope')).toBe(false)
  })

  it('r8d2783Line 含文字', () => {
    const key = Object.keys(R8D2783)[0]
    expect(r8d2783Line(key)).toContain(r8d2783Of(key)!.text)
  })
})
