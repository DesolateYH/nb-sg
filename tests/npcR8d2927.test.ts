import { describe, it, expect } from 'vitest'
import { R8D2927, r8d2927Of, r8d2927Line, r8d2927Level, isR8D2927, r8d2927Ids } from '../shared/social/npcR8d2927'

describe('NPC 稳重穆', () => {
  it('每人都有稳重穆记录', () => {
    for (const key of Object.keys(R8D2927)) {
      const v = r8d2927Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2927Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2927)[0]
    const v = r8d2927Of(key)!
    v.text = '污染'
    expect(r8d2927Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2927Of(bad)).toBeNull()
      expect(r8d2927Line(bad)).toBe('')
      expect(r8d2927Level(bad)).toBe(0)
      expect(isR8D2927(bad)).toBe(false)
    }
  })

  it('r8d2927Ids 与表键一致', () => {
    expect(r8d2927Ids()).toEqual(Object.keys(R8D2927))
  })

  it('r8d2927Level / isR8D2927 一致', () => {
    for (const key of Object.keys(R8D2927)) expect(r8d2927Level(key)).toBe(r8d2927Of(key)!.level)
    const hit = Object.keys(R8D2927).find((k) => r8d2927Level(k) >= 2)!
    expect(isR8D2927(hit)).toBe(true)
    expect(isR8D2927('nope')).toBe(false)
  })

  it('r8d2927Line 含文字', () => {
    const key = Object.keys(R8D2927)[0]
    expect(r8d2927Line(key)).toContain(r8d2927Of(key)!.text)
  })
})
