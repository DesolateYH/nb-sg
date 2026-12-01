import { describe, it, expect } from 'vitest'
import { R8D2909, r8d2909Of, r8d2909Line, r8d2909Level, isR8D2909, r8d2909Ids } from '../shared/social/npcR8d2909'

describe('NPC 沉着穆', () => {
  it('每人都有沉着穆记录', () => {
    for (const key of Object.keys(R8D2909)) {
      const v = r8d2909Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2909Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2909)[0]
    const v = r8d2909Of(key)!
    v.text = '污染'
    expect(r8d2909Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2909Of(bad)).toBeNull()
      expect(r8d2909Line(bad)).toBe('')
      expect(r8d2909Level(bad)).toBe(0)
      expect(isR8D2909(bad)).toBe(false)
    }
  })

  it('r8d2909Ids 与表键一致', () => {
    expect(r8d2909Ids()).toEqual(Object.keys(R8D2909))
  })

  it('r8d2909Level / isR8D2909 一致', () => {
    for (const key of Object.keys(R8D2909)) expect(r8d2909Level(key)).toBe(r8d2909Of(key)!.level)
    const hit = Object.keys(R8D2909).find((k) => r8d2909Level(k) >= 4)!
    expect(isR8D2909(hit)).toBe(true)
    expect(isR8D2909('nope')).toBe(false)
  })

  it('r8d2909Line 含文字', () => {
    const key = Object.keys(R8D2909)[0]
    expect(r8d2909Line(key)).toContain(r8d2909Of(key)!.text)
  })
})
