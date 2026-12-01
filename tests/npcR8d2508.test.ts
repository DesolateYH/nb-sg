import { describe, it, expect } from 'vitest'
import { R8D2508, r8d2508Of, r8d2508Line, r8d2508Level, isR8D2508, r8d2508Ids } from '../shared/social/npcR8d2508'

describe('NPC 沉稳锐', () => {
  it('每人都有沉稳锐记录', () => {
    for (const key of Object.keys(R8D2508)) {
      const v = r8d2508Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2508Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2508)[0]
    const v = r8d2508Of(key)!
    v.text = '污染'
    expect(r8d2508Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2508Of(bad)).toBeNull()
      expect(r8d2508Line(bad)).toBe('')
      expect(r8d2508Level(bad)).toBe(0)
      expect(isR8D2508(bad)).toBe(false)
    }
  })

  it('r8d2508Ids 与表键一致', () => {
    expect(r8d2508Ids()).toEqual(Object.keys(R8D2508))
  })

  it('r8d2508Level / isR8D2508 一致', () => {
    for (const key of Object.keys(R8D2508)) expect(r8d2508Level(key)).toBe(r8d2508Of(key)!.level)
    const hit = Object.keys(R8D2508).find((k) => r8d2508Level(k) >= 3)!
    expect(isR8D2508(hit)).toBe(true)
    expect(isR8D2508('nope')).toBe(false)
  })

  it('r8d2508Line 含文字', () => {
    const key = Object.keys(R8D2508)[0]
    expect(r8d2508Line(key)).toContain(r8d2508Of(key)!.text)
  })
})
