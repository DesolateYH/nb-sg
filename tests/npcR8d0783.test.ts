import { describe, it, expect } from 'vitest'
import { R8D0783, r8d0783Of, r8d0783Line, r8d0783Level, isR8D0783, r8d0783Ids } from '../shared/social/npcR8d0783'

describe('NPC 勤俭骨', () => {
  it('每人都有勤俭骨记录', () => {
    for (const key of Object.keys(R8D0783)) {
      const v = r8d0783Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0783Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0783)[0]
    const v = r8d0783Of(key)!
    v.text = '污染'
    expect(r8d0783Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0783Of(bad)).toBeNull()
      expect(r8d0783Line(bad)).toBe('')
      expect(r8d0783Level(bad)).toBe(0)
      expect(isR8D0783(bad)).toBe(false)
    }
  })

  it('r8d0783Ids 与表键一致', () => {
    expect(r8d0783Ids()).toEqual(Object.keys(R8D0783))
  })

  it('r8d0783Level / isR8D0783 一致', () => {
    for (const key of Object.keys(R8D0783)) expect(r8d0783Level(key)).toBe(r8d0783Of(key)!.level)
    const hit = Object.keys(R8D0783).find((k) => r8d0783Level(k) >= 3)!
    expect(isR8D0783(hit)).toBe(true)
    expect(isR8D0783('nope')).toBe(false)
  })

  it('r8d0783Line 含文字', () => {
    const key = Object.keys(R8D0783)[0]
    expect(r8d0783Line(key)).toContain(r8d0783Of(key)!.text)
  })
})
