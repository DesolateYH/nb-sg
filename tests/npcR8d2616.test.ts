import { describe, it, expect } from 'vitest'
import { R8D2616, r8d2616Of, r8d2616Line, r8d2616Level, isR8D2616, r8d2616Ids } from '../shared/social/npcR8d2616'

describe('NPC 倔强韧', () => {
  it('每人都有倔强韧记录', () => {
    for (const key of Object.keys(R8D2616)) {
      const v = r8d2616Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2616Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2616)[0]
    const v = r8d2616Of(key)!
    v.text = '污染'
    expect(r8d2616Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2616Of(bad)).toBeNull()
      expect(r8d2616Line(bad)).toBe('')
      expect(r8d2616Level(bad)).toBe(0)
      expect(isR8D2616(bad)).toBe(false)
    }
  })

  it('r8d2616Ids 与表键一致', () => {
    expect(r8d2616Ids()).toEqual(Object.keys(R8D2616))
  })

  it('r8d2616Level / isR8D2616 一致', () => {
    for (const key of Object.keys(R8D2616)) expect(r8d2616Level(key)).toBe(r8d2616Of(key)!.level)
    const hit = Object.keys(R8D2616).find((k) => r8d2616Level(k) >= 1)!
    expect(isR8D2616(hit)).toBe(true)
    expect(isR8D2616('nope')).toBe(false)
  })

  it('r8d2616Line 含文字', () => {
    const key = Object.keys(R8D2616)[0]
    expect(r8d2616Line(key)).toContain(r8d2616Of(key)!.text)
  })
})
