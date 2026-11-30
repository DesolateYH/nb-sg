import { describe, it, expect } from 'vitest'
import { R8D1616, r8d1616Of, r8d1616Line, r8d1616Level, isR8D1616, r8d1616Ids } from '../shared/social/npcR8d1616'

describe('NPC 倔强识', () => {
  it('每人都有倔强识记录', () => {
    for (const key of Object.keys(R8D1616)) {
      const v = r8d1616Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1616Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1616)[0]
    const v = r8d1616Of(key)!
    v.text = '污染'
    expect(r8d1616Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1616Of(bad)).toBeNull()
      expect(r8d1616Line(bad)).toBe('')
      expect(r8d1616Level(bad)).toBe(0)
      expect(isR8D1616(bad)).toBe(false)
    }
  })

  it('r8d1616Ids 与表键一致', () => {
    expect(r8d1616Ids()).toEqual(Object.keys(R8D1616))
  })

  it('r8d1616Level / isR8D1616 一致', () => {
    for (const key of Object.keys(R8D1616)) expect(r8d1616Level(key)).toBe(r8d1616Of(key)!.level)
    const hit = Object.keys(R8D1616).find((k) => r8d1616Level(k) >= 1)!
    expect(isR8D1616(hit)).toBe(true)
    expect(isR8D1616('nope')).toBe(false)
  })

  it('r8d1616Line 含文字', () => {
    const key = Object.keys(R8D1616)[0]
    expect(r8d1616Line(key)).toContain(r8d1616Of(key)!.text)
  })
})
