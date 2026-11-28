import { describe, it, expect } from 'vitest'
import { R8D0552, r8d0552Of, r8d0552Line, r8d0552Level, isR8D0552, r8d0552Ids } from '../shared/social/npcR8d0552'

describe('NPC 耿直神', () => {
  it('每人都有耿直神记录', () => {
    for (const key of Object.keys(R8D0552)) {
      const v = r8d0552Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0552Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0552)[0]
    const v = r8d0552Of(key)!
    v.text = '污染'
    expect(r8d0552Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0552Of(bad)).toBeNull()
      expect(r8d0552Line(bad)).toBe('')
      expect(r8d0552Level(bad)).toBe(0)
      expect(isR8D0552(bad)).toBe(false)
    }
  })

  it('r8d0552Ids 与表键一致', () => {
    expect(r8d0552Ids()).toEqual(Object.keys(R8D0552))
  })

  it('r8d0552Level / isR8D0552 一致', () => {
    for (const key of Object.keys(R8D0552)) expect(r8d0552Level(key)).toBe(r8d0552Of(key)!.level)
    const hit = Object.keys(R8D0552).find((k) => r8d0552Level(k) >= 2)!
    expect(isR8D0552(hit)).toBe(true)
    expect(isR8D0552('nope')).toBe(false)
  })

  it('r8d0552Line 含文字', () => {
    const key = Object.keys(R8D0552)[0]
    expect(r8d0552Line(key)).toContain(r8d0552Of(key)!.text)
  })
})
