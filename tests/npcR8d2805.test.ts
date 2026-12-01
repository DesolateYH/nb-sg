import { describe, it, expect } from 'vitest'
import { R8D2805, r8d2805Of, r8d2805Line, r8d2805Level, isR8D2805, r8d2805Ids } from '../shared/social/npcR8d2805'

describe('NPC 敏锐肃', () => {
  it('每人都有敏锐肃记录', () => {
    for (const key of Object.keys(R8D2805)) {
      const v = r8d2805Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2805Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2805)[0]
    const v = r8d2805Of(key)!
    v.text = '污染'
    expect(r8d2805Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2805Of(bad)).toBeNull()
      expect(r8d2805Line(bad)).toBe('')
      expect(r8d2805Level(bad)).toBe(0)
      expect(isR8D2805(bad)).toBe(false)
    }
  })

  it('r8d2805Ids 与表键一致', () => {
    expect(r8d2805Ids()).toEqual(Object.keys(R8D2805))
  })

  it('r8d2805Level / isR8D2805 一致', () => {
    for (const key of Object.keys(R8D2805)) expect(r8d2805Level(key)).toBe(r8d2805Of(key)!.level)
    const hit = Object.keys(R8D2805).find((k) => r8d2805Level(k) >= 5)!
    expect(isR8D2805(hit)).toBe(true)
    expect(isR8D2805('nope')).toBe(false)
  })

  it('r8d2805Line 含文字', () => {
    const key = Object.keys(R8D2805)[0]
    expect(r8d2805Line(key)).toContain(r8d2805Of(key)!.text)
  })
})
