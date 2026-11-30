import { describe, it, expect } from 'vitest'
import { R8D1508, r8d1508Of, r8d1508Line, r8d1508Level, isR8D1508, r8d1508Ids } from '../shared/social/npcR8d1508'

describe('NPC 沉稳见', () => {
  it('每人都有沉稳见记录', () => {
    for (const key of Object.keys(R8D1508)) {
      const v = r8d1508Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1508Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1508)[0]
    const v = r8d1508Of(key)!
    v.text = '污染'
    expect(r8d1508Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1508Of(bad)).toBeNull()
      expect(r8d1508Line(bad)).toBe('')
      expect(r8d1508Level(bad)).toBe(0)
      expect(isR8D1508(bad)).toBe(false)
    }
  })

  it('r8d1508Ids 与表键一致', () => {
    expect(r8d1508Ids()).toEqual(Object.keys(R8D1508))
  })

  it('r8d1508Level / isR8D1508 一致', () => {
    for (const key of Object.keys(R8D1508)) expect(r8d1508Level(key)).toBe(r8d1508Of(key)!.level)
    const hit = Object.keys(R8D1508).find((k) => r8d1508Level(k) >= 3)!
    expect(isR8D1508(hit)).toBe(true)
    expect(isR8D1508('nope')).toBe(false)
  })

  it('r8d1508Line 含文字', () => {
    const key = Object.keys(R8D1508)[0]
    expect(r8d1508Line(key)).toContain(r8d1508Of(key)!.text)
  })
})
