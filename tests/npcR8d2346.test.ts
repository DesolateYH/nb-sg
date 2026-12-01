import { describe, it, expect } from 'vitest'
import { R8D2346, r8d2346Of, r8d2346Line, r8d2346Level, isR8D2346, r8d2346Ids } from '../shared/social/npcR8d2346'

describe('NPC 机警魂', () => {
  it('每人都有机警魂记录', () => {
    for (const key of Object.keys(R8D2346)) {
      const v = r8d2346Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2346Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2346)[0]
    const v = r8d2346Of(key)!
    v.text = '污染'
    expect(r8d2346Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2346Of(bad)).toBeNull()
      expect(r8d2346Line(bad)).toBe('')
      expect(r8d2346Level(bad)).toBe(0)
      expect(isR8D2346(bad)).toBe(false)
    }
  })

  it('r8d2346Ids 与表键一致', () => {
    expect(r8d2346Ids()).toEqual(Object.keys(R8D2346))
  })

  it('r8d2346Level / isR8D2346 一致', () => {
    for (const key of Object.keys(R8D2346)) expect(r8d2346Level(key)).toBe(r8d2346Of(key)!.level)
    const hit = Object.keys(R8D2346).find((k) => r8d2346Level(k) >= 1)!
    expect(isR8D2346(hit)).toBe(true)
    expect(isR8D2346('nope')).toBe(false)
  })

  it('r8d2346Line 含文字', () => {
    const key = Object.keys(R8D2346)[0]
    expect(r8d2346Line(key)).toContain(r8d2346Of(key)!.text)
  })
})
