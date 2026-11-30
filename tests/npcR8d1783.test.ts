import { describe, it, expect } from 'vitest'
import { R8D1783, r8d1783Of, r8d1783Line, r8d1783Level, isR8D1783, r8d1783Ids } from '../shared/social/npcR8d1783'

describe('NPC 勤俭品', () => {
  it('每人都有勤俭品记录', () => {
    for (const key of Object.keys(R8D1783)) {
      const v = r8d1783Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1783Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1783)[0]
    const v = r8d1783Of(key)!
    v.text = '污染'
    expect(r8d1783Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1783Of(bad)).toBeNull()
      expect(r8d1783Line(bad)).toBe('')
      expect(r8d1783Level(bad)).toBe(0)
      expect(isR8D1783(bad)).toBe(false)
    }
  })

  it('r8d1783Ids 与表键一致', () => {
    expect(r8d1783Ids()).toEqual(Object.keys(R8D1783))
  })

  it('r8d1783Level / isR8D1783 一致', () => {
    for (const key of Object.keys(R8D1783)) expect(r8d1783Level(key)).toBe(r8d1783Of(key)!.level)
    const hit = Object.keys(R8D1783).find((k) => r8d1783Level(k) >= 3)!
    expect(isR8D1783(hit)).toBe(true)
    expect(isR8D1783('nope')).toBe(false)
  })

  it('r8d1783Line 含文字', () => {
    const key = Object.keys(R8D1783)[0]
    expect(r8d1783Line(key)).toContain(r8d1783Of(key)!.text)
  })
})
