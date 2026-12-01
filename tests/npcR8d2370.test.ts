import { describe, it, expect } from 'vitest'
import { R8D2370, r8d2370Of, r8d2370Line, r8d2370Level, isR8D2370, r8d2370Ids } from '../shared/social/npcR8d2370'

describe('NPC 无畏魂', () => {
  it('每人都有无畏魂记录', () => {
    for (const key of Object.keys(R8D2370)) {
      const v = r8d2370Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2370Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2370)[0]
    const v = r8d2370Of(key)!
    v.text = '污染'
    expect(r8d2370Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2370Of(bad)).toBeNull()
      expect(r8d2370Line(bad)).toBe('')
      expect(r8d2370Level(bad)).toBe(0)
      expect(isR8D2370(bad)).toBe(false)
    }
  })

  it('r8d2370Ids 与表键一致', () => {
    expect(r8d2370Ids()).toEqual(Object.keys(R8D2370))
  })

  it('r8d2370Level / isR8D2370 一致', () => {
    for (const key of Object.keys(R8D2370)) expect(r8d2370Level(key)).toBe(r8d2370Of(key)!.level)
    const hit = Object.keys(R8D2370).find((k) => r8d2370Level(k) >= 5)!
    expect(isR8D2370(hit)).toBe(true)
    expect(isR8D2370('nope')).toBe(false)
  })

  it('r8d2370Line 含文字', () => {
    const key = Object.keys(R8D2370)[0]
    expect(r8d2370Line(key)).toContain(r8d2370Of(key)!.text)
  })
})
