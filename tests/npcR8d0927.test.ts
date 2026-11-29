import { describe, it, expect } from 'vitest'
import { R8D0927, r8d0927Of, r8d0927Line, r8d0927Level, isR8D0927, r8d0927Ids } from '../shared/social/npcR8d0927'

describe('NPC 稳重锋', () => {
  it('每人都有稳重锋记录', () => {
    for (const key of Object.keys(R8D0927)) {
      const v = r8d0927Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0927Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0927)[0]
    const v = r8d0927Of(key)!
    v.text = '污染'
    expect(r8d0927Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0927Of(bad)).toBeNull()
      expect(r8d0927Line(bad)).toBe('')
      expect(r8d0927Level(bad)).toBe(0)
      expect(isR8D0927(bad)).toBe(false)
    }
  })

  it('r8d0927Ids 与表键一致', () => {
    expect(r8d0927Ids()).toEqual(Object.keys(R8D0927))
  })

  it('r8d0927Level / isR8D0927 一致', () => {
    for (const key of Object.keys(R8D0927)) expect(r8d0927Level(key)).toBe(r8d0927Of(key)!.level)
    const hit = Object.keys(R8D0927).find((k) => r8d0927Level(k) >= 2)!
    expect(isR8D0927(hit)).toBe(true)
    expect(isR8D0927('nope')).toBe(false)
  })

  it('r8d0927Line 含文字', () => {
    const key = Object.keys(R8D0927)[0]
    expect(r8d0927Line(key)).toContain(r8d0927Of(key)!.text)
  })
})
