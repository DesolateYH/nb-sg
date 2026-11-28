import { describe, it, expect } from 'vitest'
import { R8D0230, r8d0230Of, r8d0230Line, r8d0230Level, isR8D0230, r8d0230Ids } from '../shared/social/npcR8d0230'

describe('NPC 诚恳性', () => {
  it('每人都有诚恳性记录', () => {
    for (const key of Object.keys(R8D0230)) {
      const v = r8d0230Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0230Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0230)[0]
    const v = r8d0230Of(key)!
    v.text = '污染'
    expect(r8d0230Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0230Of(bad)).toBeNull()
      expect(r8d0230Line(bad)).toBe('')
      expect(r8d0230Level(bad)).toBe(0)
      expect(isR8D0230(bad)).toBe(false)
    }
  })

  it('r8d0230Ids 与表键一致', () => {
    expect(r8d0230Ids()).toEqual(Object.keys(R8D0230))
  })

  it('r8d0230Level / isR8D0230 一致', () => {
    for (const key of Object.keys(R8D0230)) expect(r8d0230Level(key)).toBe(r8d0230Of(key)!.level)
    const hit = Object.keys(R8D0230).find((k) => r8d0230Level(k) >= 5)!
    expect(isR8D0230(hit)).toBe(true)
    expect(isR8D0230('nope')).toBe(false)
  })

  it('r8d0230Line 含文字', () => {
    const key = Object.keys(R8D0230)[0]
    expect(r8d0230Line(key)).toContain(r8d0230Of(key)!.text)
  })
})
