import { describe, it, expect } from 'vitest'
import { R8D0909, r8d0909Of, r8d0909Line, r8d0909Level, isR8D0909, r8d0909Ids } from '../shared/social/npcR8d0909'

describe('NPC 沉着锋', () => {
  it('每人都有沉着锋记录', () => {
    for (const key of Object.keys(R8D0909)) {
      const v = r8d0909Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0909Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0909)[0]
    const v = r8d0909Of(key)!
    v.text = '污染'
    expect(r8d0909Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0909Of(bad)).toBeNull()
      expect(r8d0909Line(bad)).toBe('')
      expect(r8d0909Level(bad)).toBe(0)
      expect(isR8D0909(bad)).toBe(false)
    }
  })

  it('r8d0909Ids 与表键一致', () => {
    expect(r8d0909Ids()).toEqual(Object.keys(R8D0909))
  })

  it('r8d0909Level / isR8D0909 一致', () => {
    for (const key of Object.keys(R8D0909)) expect(r8d0909Level(key)).toBe(r8d0909Of(key)!.level)
    const hit = Object.keys(R8D0909).find((k) => r8d0909Level(k) >= 4)!
    expect(isR8D0909(hit)).toBe(true)
    expect(isR8D0909('nope')).toBe(false)
  })

  it('r8d0909Line 含文字', () => {
    const key = Object.keys(R8D0909)[0]
    expect(r8d0909Line(key)).toContain(r8d0909Of(key)!.text)
  })
})
