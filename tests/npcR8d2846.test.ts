import { describe, it, expect } from 'vitest'
import { R8D2846, r8d2846Of, r8d2846Line, r8d2846Level, isR8D2846, r8d2846Ids } from '../shared/social/npcR8d2846'

describe('NPC 机警肃', () => {
  it('每人都有机警肃记录', () => {
    for (const key of Object.keys(R8D2846)) {
      const v = r8d2846Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2846Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2846)[0]
    const v = r8d2846Of(key)!
    v.text = '污染'
    expect(r8d2846Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2846Of(bad)).toBeNull()
      expect(r8d2846Line(bad)).toBe('')
      expect(r8d2846Level(bad)).toBe(0)
      expect(isR8D2846(bad)).toBe(false)
    }
  })

  it('r8d2846Ids 与表键一致', () => {
    expect(r8d2846Ids()).toEqual(Object.keys(R8D2846))
  })

  it('r8d2846Level / isR8D2846 一致', () => {
    for (const key of Object.keys(R8D2846)) expect(r8d2846Level(key)).toBe(r8d2846Of(key)!.level)
    const hit = Object.keys(R8D2846).find((k) => r8d2846Level(k) >= 1)!
    expect(isR8D2846(hit)).toBe(true)
    expect(isR8D2846('nope')).toBe(false)
  })

  it('r8d2846Line 含文字', () => {
    const key = Object.keys(R8D2846)[0]
    expect(r8d2846Line(key)).toContain(r8d2846Of(key)!.text)
  })
})
