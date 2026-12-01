import { describe, it, expect } from 'vitest'
import { R8D2602, r8d2602Of, r8d2602Line, r8d2602Level, isR8D2602, r8d2602Ids } from '../shared/social/npcR8d2602'

describe('NPC 睿智韧', () => {
  it('每人都有睿智韧记录', () => {
    for (const key of Object.keys(R8D2602)) {
      const v = r8d2602Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2602Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2602)[0]
    const v = r8d2602Of(key)!
    v.text = '污染'
    expect(r8d2602Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2602Of(bad)).toBeNull()
      expect(r8d2602Line(bad)).toBe('')
      expect(r8d2602Level(bad)).toBe(0)
      expect(isR8D2602(bad)).toBe(false)
    }
  })

  it('r8d2602Ids 与表键一致', () => {
    expect(r8d2602Ids()).toEqual(Object.keys(R8D2602))
  })

  it('r8d2602Level / isR8D2602 一致', () => {
    for (const key of Object.keys(R8D2602)) expect(r8d2602Level(key)).toBe(r8d2602Of(key)!.level)
    const hit = Object.keys(R8D2602).find((k) => r8d2602Level(k) >= 2)!
    expect(isR8D2602(hit)).toBe(true)
    expect(isR8D2602('nope')).toBe(false)
  })

  it('r8d2602Line 含文字', () => {
    const key = Object.keys(R8D2602)[0]
    expect(r8d2602Line(key)).toContain(r8d2602Of(key)!.text)
  })
})
