import { describe, it, expect } from 'vitest'
import { R8D0616, r8d0616Of, r8d0616Line, r8d0616Level, isR8D0616, r8d0616Ids } from '../shared/social/npcR8d0616'

describe('NPC 倔强韵', () => {
  it('每人都有倔强韵记录', () => {
    for (const key of Object.keys(R8D0616)) {
      const v = r8d0616Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0616Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0616)[0]
    const v = r8d0616Of(key)!
    v.text = '污染'
    expect(r8d0616Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0616Of(bad)).toBeNull()
      expect(r8d0616Line(bad)).toBe('')
      expect(r8d0616Level(bad)).toBe(0)
      expect(isR8D0616(bad)).toBe(false)
    }
  })

  it('r8d0616Ids 与表键一致', () => {
    expect(r8d0616Ids()).toEqual(Object.keys(R8D0616))
  })

  it('r8d0616Level / isR8D0616 一致', () => {
    for (const key of Object.keys(R8D0616)) expect(r8d0616Level(key)).toBe(r8d0616Of(key)!.level)
    const hit = Object.keys(R8D0616).find((k) => r8d0616Level(k) >= 1)!
    expect(isR8D0616(hit)).toBe(true)
    expect(isR8D0616('nope')).toBe(false)
  })

  it('r8d0616Line 含文字', () => {
    const key = Object.keys(R8D0616)[0]
    expect(r8d0616Line(key)).toContain(r8d0616Of(key)!.text)
  })
})
