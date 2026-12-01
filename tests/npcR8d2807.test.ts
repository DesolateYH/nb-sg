import { describe, it, expect } from 'vitest'
import { R8D2807, r8d2807Of, r8d2807Line, r8d2807Level, isR8D2807, r8d2807Ids } from '../shared/social/npcR8d2807'

describe('NPC 坚毅肃', () => {
  it('每人都有坚毅肃记录', () => {
    for (const key of Object.keys(R8D2807)) {
      const v = r8d2807Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2807Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2807)[0]
    const v = r8d2807Of(key)!
    v.text = '污染'
    expect(r8d2807Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2807Of(bad)).toBeNull()
      expect(r8d2807Line(bad)).toBe('')
      expect(r8d2807Level(bad)).toBe(0)
      expect(isR8D2807(bad)).toBe(false)
    }
  })

  it('r8d2807Ids 与表键一致', () => {
    expect(r8d2807Ids()).toEqual(Object.keys(R8D2807))
  })

  it('r8d2807Level / isR8D2807 一致', () => {
    for (const key of Object.keys(R8D2807)) expect(r8d2807Level(key)).toBe(r8d2807Of(key)!.level)
    const hit = Object.keys(R8D2807).find((k) => r8d2807Level(k) >= 2)!
    expect(isR8D2807(hit)).toBe(true)
    expect(isR8D2807('nope')).toBe(false)
  })

  it('r8d2807Line 含文字', () => {
    const key = Object.keys(R8D2807)[0]
    expect(r8d2807Line(key)).toContain(r8d2807Of(key)!.text)
  })
})
