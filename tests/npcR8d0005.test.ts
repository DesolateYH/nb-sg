import { describe, it, expect } from 'vitest'
import { R8D0005, r8d0005Of, r8d0005Line, r8d0005Level, isR8D0005, r8d0005Ids } from '../shared/social/npcR8d0005'

describe('NPC 敏锐度', () => {
  it('每人都有敏锐度记录', () => {
    for (const key of Object.keys(R8D0005)) {
      const v = r8d0005Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0005Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0005)[0]
    const v = r8d0005Of(key)!
    v.text = '污染'
    expect(r8d0005Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0005Of(bad)).toBeNull()
      expect(r8d0005Line(bad)).toBe('')
      expect(r8d0005Level(bad)).toBe(0)
      expect(isR8D0005(bad)).toBe(false)
    }
  })

  it('r8d0005Ids 与表键一致', () => {
    expect(r8d0005Ids()).toEqual(Object.keys(R8D0005))
  })

  it('r8d0005Level / isR8D0005 一致', () => {
    for (const key of Object.keys(R8D0005)) expect(r8d0005Level(key)).toBe(r8d0005Of(key)!.level)
    const hit = Object.keys(R8D0005).find((k) => r8d0005Level(k) >= 5)!
    expect(isR8D0005(hit)).toBe(true)
    expect(isR8D0005('nope')).toBe(false)
  })

  it('r8d0005Line 含文字', () => {
    const key = Object.keys(R8D0005)[0]
    expect(r8d0005Line(key)).toContain(r8d0005Of(key)!.text)
  })
})
