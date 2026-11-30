import { describe, it, expect } from 'vitest'
import { R8D1187, r8d1187Of, r8d1187Line, r8d1187Level, isR8D1187, r8d1187Ids } from '../shared/social/npcR8d1187'

describe('NPC 廉洁情', () => {
  it('每人都有廉洁情记录', () => {
    for (const key of Object.keys(R8D1187)) {
      const v = r8d1187Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1187Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1187)[0]
    const v = r8d1187Of(key)!
    v.text = '污染'
    expect(r8d1187Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1187Of(bad)).toBeNull()
      expect(r8d1187Line(bad)).toBe('')
      expect(r8d1187Level(bad)).toBe(0)
      expect(isR8D1187(bad)).toBe(false)
    }
  })

  it('r8d1187Ids 与表键一致', () => {
    expect(r8d1187Ids()).toEqual(Object.keys(R8D1187))
  })

  it('r8d1187Level / isR8D1187 一致', () => {
    for (const key of Object.keys(R8D1187)) expect(r8d1187Level(key)).toBe(r8d1187Of(key)!.level)
    const hit = Object.keys(R8D1187).find((k) => r8d1187Level(k) >= 2)!
    expect(isR8D1187(hit)).toBe(true)
    expect(isR8D1187('nope')).toBe(false)
  })

  it('r8d1187Line 含文字', () => {
    const key = Object.keys(R8D1187)[0]
    expect(r8d1187Line(key)).toContain(r8d1187Of(key)!.text)
  })
})
