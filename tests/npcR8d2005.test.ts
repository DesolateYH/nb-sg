import { describe, it, expect } from 'vitest'
import { R8D2005, r8d2005Of, r8d2005Line, r8d2005Level, isR8D2005, r8d2005Ids } from '../shared/social/npcR8d2005'

describe('NPC 敏锐风', () => {
  it('每人都有敏锐风记录', () => {
    for (const key of Object.keys(R8D2005)) {
      const v = r8d2005Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2005Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2005)[0]
    const v = r8d2005Of(key)!
    v.text = '污染'
    expect(r8d2005Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2005Of(bad)).toBeNull()
      expect(r8d2005Line(bad)).toBe('')
      expect(r8d2005Level(bad)).toBe(0)
      expect(isR8D2005(bad)).toBe(false)
    }
  })

  it('r8d2005Ids 与表键一致', () => {
    expect(r8d2005Ids()).toEqual(Object.keys(R8D2005))
  })

  it('r8d2005Level / isR8D2005 一致', () => {
    for (const key of Object.keys(R8D2005)) expect(r8d2005Level(key)).toBe(r8d2005Of(key)!.level)
    const hit = Object.keys(R8D2005).find((k) => r8d2005Level(k) >= 5)!
    expect(isR8D2005(hit)).toBe(true)
    expect(isR8D2005('nope')).toBe(false)
  })

  it('r8d2005Line 含文字', () => {
    const key = Object.keys(R8D2005)[0]
    expect(r8d2005Line(key)).toContain(r8d2005Of(key)!.text)
  })
})
