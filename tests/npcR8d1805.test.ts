import { describe, it, expect } from 'vitest'
import { R8D1805, r8d1805Of, r8d1805Line, r8d1805Level, isR8D1805, r8d1805Ids } from '../shared/social/npcR8d1805'

describe('NPC 敏锐格', () => {
  it('每人都有敏锐格记录', () => {
    for (const key of Object.keys(R8D1805)) {
      const v = r8d1805Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1805Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1805)[0]
    const v = r8d1805Of(key)!
    v.text = '污染'
    expect(r8d1805Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1805Of(bad)).toBeNull()
      expect(r8d1805Line(bad)).toBe('')
      expect(r8d1805Level(bad)).toBe(0)
      expect(isR8D1805(bad)).toBe(false)
    }
  })

  it('r8d1805Ids 与表键一致', () => {
    expect(r8d1805Ids()).toEqual(Object.keys(R8D1805))
  })

  it('r8d1805Level / isR8D1805 一致', () => {
    for (const key of Object.keys(R8D1805)) expect(r8d1805Level(key)).toBe(r8d1805Of(key)!.level)
    const hit = Object.keys(R8D1805).find((k) => r8d1805Level(k) >= 5)!
    expect(isR8D1805(hit)).toBe(true)
    expect(isR8D1805('nope')).toBe(false)
  })

  it('r8d1805Line 含文字', () => {
    const key = Object.keys(R8D1805)[0]
    expect(r8d1805Line(key)).toContain(r8d1805Of(key)!.text)
  })
})
