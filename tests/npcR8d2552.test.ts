import { describe, it, expect } from 'vitest'
import { R8D2552, r8d2552Of, r8d2552Line, r8d2552Level, isR8D2552, r8d2552Ids } from '../shared/social/npcR8d2552'

describe('NPC 耿直锐', () => {
  it('每人都有耿直锐记录', () => {
    for (const key of Object.keys(R8D2552)) {
      const v = r8d2552Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2552Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2552)[0]
    const v = r8d2552Of(key)!
    v.text = '污染'
    expect(r8d2552Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2552Of(bad)).toBeNull()
      expect(r8d2552Line(bad)).toBe('')
      expect(r8d2552Level(bad)).toBe(0)
      expect(isR8D2552(bad)).toBe(false)
    }
  })

  it('r8d2552Ids 与表键一致', () => {
    expect(r8d2552Ids()).toEqual(Object.keys(R8D2552))
  })

  it('r8d2552Level / isR8D2552 一致', () => {
    for (const key of Object.keys(R8D2552)) expect(r8d2552Level(key)).toBe(r8d2552Of(key)!.level)
    const hit = Object.keys(R8D2552).find((k) => r8d2552Level(k) >= 2)!
    expect(isR8D2552(hit)).toBe(true)
    expect(isR8D2552('nope')).toBe(false)
  })

  it('r8d2552Line 含文字', () => {
    const key = Object.keys(R8D2552)[0]
    expect(r8d2552Line(key)).toContain(r8d2552Of(key)!.text)
  })
})
