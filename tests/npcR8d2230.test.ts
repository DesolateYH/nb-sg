import { describe, it, expect } from 'vitest'
import { R8D2230, r8d2230Of, r8d2230Line, r8d2230Level, isR8D2230, r8d2230Ids } from '../shared/social/npcR8d2230'

describe('NPC 诚恳态', () => {
  it('每人都有诚恳态记录', () => {
    for (const key of Object.keys(R8D2230)) {
      const v = r8d2230Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2230Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2230)[0]
    const v = r8d2230Of(key)!
    v.text = '污染'
    expect(r8d2230Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2230Of(bad)).toBeNull()
      expect(r8d2230Line(bad)).toBe('')
      expect(r8d2230Level(bad)).toBe(0)
      expect(isR8D2230(bad)).toBe(false)
    }
  })

  it('r8d2230Ids 与表键一致', () => {
    expect(r8d2230Ids()).toEqual(Object.keys(R8D2230))
  })

  it('r8d2230Level / isR8D2230 一致', () => {
    for (const key of Object.keys(R8D2230)) expect(r8d2230Level(key)).toBe(r8d2230Of(key)!.level)
    const hit = Object.keys(R8D2230).find((k) => r8d2230Level(k) >= 5)!
    expect(isR8D2230(hit)).toBe(true)
    expect(isR8D2230('nope')).toBe(false)
  })

  it('r8d2230Line 含文字', () => {
    const key = Object.keys(R8D2230)[0]
    expect(r8d2230Line(key)).toContain(r8d2230Of(key)!.text)
  })
})
