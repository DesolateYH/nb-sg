import { describe, it, expect } from 'vitest'
import { R8D0508, r8d0508Of, r8d0508Line, r8d0508Level, isR8D0508, r8d0508Ids } from '../shared/social/npcR8d0508'

describe('NPC 沉稳神', () => {
  it('每人都有沉稳神记录', () => {
    for (const key of Object.keys(R8D0508)) {
      const v = r8d0508Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0508Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0508)[0]
    const v = r8d0508Of(key)!
    v.text = '污染'
    expect(r8d0508Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0508Of(bad)).toBeNull()
      expect(r8d0508Line(bad)).toBe('')
      expect(r8d0508Level(bad)).toBe(0)
      expect(isR8D0508(bad)).toBe(false)
    }
  })

  it('r8d0508Ids 与表键一致', () => {
    expect(r8d0508Ids()).toEqual(Object.keys(R8D0508))
  })

  it('r8d0508Level / isR8D0508 一致', () => {
    for (const key of Object.keys(R8D0508)) expect(r8d0508Level(key)).toBe(r8d0508Of(key)!.level)
    const hit = Object.keys(R8D0508).find((k) => r8d0508Level(k) >= 3)!
    expect(isR8D0508(hit)).toBe(true)
    expect(isR8D0508('nope')).toBe(false)
  })

  it('r8d0508Line 含文字', () => {
    const key = Object.keys(R8D0508)[0]
    expect(r8d0508Line(key)).toContain(r8d0508Of(key)!.text)
  })
})
