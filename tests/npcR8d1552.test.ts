import { describe, it, expect } from 'vitest'
import { R8D1552, r8d1552Of, r8d1552Line, r8d1552Level, isR8D1552, r8d1552Ids } from '../shared/social/npcR8d1552'

describe('NPC 耿直见', () => {
  it('每人都有耿直见记录', () => {
    for (const key of Object.keys(R8D1552)) {
      const v = r8d1552Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1552Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1552)[0]
    const v = r8d1552Of(key)!
    v.text = '污染'
    expect(r8d1552Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1552Of(bad)).toBeNull()
      expect(r8d1552Line(bad)).toBe('')
      expect(r8d1552Level(bad)).toBe(0)
      expect(isR8D1552(bad)).toBe(false)
    }
  })

  it('r8d1552Ids 与表键一致', () => {
    expect(r8d1552Ids()).toEqual(Object.keys(R8D1552))
  })

  it('r8d1552Level / isR8D1552 一致', () => {
    for (const key of Object.keys(R8D1552)) expect(r8d1552Level(key)).toBe(r8d1552Of(key)!.level)
    const hit = Object.keys(R8D1552).find((k) => r8d1552Level(k) >= 2)!
    expect(isR8D1552(hit)).toBe(true)
    expect(isR8D1552('nope')).toBe(false)
  })

  it('r8d1552Line 含文字', () => {
    const key = Object.keys(R8D1552)[0]
    expect(r8d1552Line(key)).toContain(r8d1552Of(key)!.text)
  })
})
