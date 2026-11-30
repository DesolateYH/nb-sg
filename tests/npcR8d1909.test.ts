import { describe, it, expect } from 'vitest'
import { R8D1909, r8d1909Of, r8d1909Line, r8d1909Level, isR8D1909, r8d1909Ids } from '../shared/social/npcR8d1909'

describe('NPC 沉着怀', () => {
  it('每人都有沉着怀记录', () => {
    for (const key of Object.keys(R8D1909)) {
      const v = r8d1909Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1909Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1909)[0]
    const v = r8d1909Of(key)!
    v.text = '污染'
    expect(r8d1909Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1909Of(bad)).toBeNull()
      expect(r8d1909Line(bad)).toBe('')
      expect(r8d1909Level(bad)).toBe(0)
      expect(isR8D1909(bad)).toBe(false)
    }
  })

  it('r8d1909Ids 与表键一致', () => {
    expect(r8d1909Ids()).toEqual(Object.keys(R8D1909))
  })

  it('r8d1909Level / isR8D1909 一致', () => {
    for (const key of Object.keys(R8D1909)) expect(r8d1909Level(key)).toBe(r8d1909Of(key)!.level)
    const hit = Object.keys(R8D1909).find((k) => r8d1909Level(k) >= 4)!
    expect(isR8D1909(hit)).toBe(true)
    expect(isR8D1909('nope')).toBe(false)
  })

  it('r8d1909Line 含文字', () => {
    const key = Object.keys(R8D1909)[0]
    expect(r8d1909Line(key)).toContain(r8d1909Of(key)!.text)
  })
})
