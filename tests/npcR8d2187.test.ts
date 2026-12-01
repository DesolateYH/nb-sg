import { describe, it, expect } from 'vitest'
import { R8D2187, r8d2187Of, r8d2187Line, r8d2187Level, isR8D2187, r8d2187Ids } from '../shared/social/npcR8d2187'

describe('NPC 廉洁姿', () => {
  it('每人都有廉洁姿记录', () => {
    for (const key of Object.keys(R8D2187)) {
      const v = r8d2187Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2187Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2187)[0]
    const v = r8d2187Of(key)!
    v.text = '污染'
    expect(r8d2187Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2187Of(bad)).toBeNull()
      expect(r8d2187Line(bad)).toBe('')
      expect(r8d2187Level(bad)).toBe(0)
      expect(isR8D2187(bad)).toBe(false)
    }
  })

  it('r8d2187Ids 与表键一致', () => {
    expect(r8d2187Ids()).toEqual(Object.keys(R8D2187))
  })

  it('r8d2187Level / isR8D2187 一致', () => {
    for (const key of Object.keys(R8D2187)) expect(r8d2187Level(key)).toBe(r8d2187Of(key)!.level)
    const hit = Object.keys(R8D2187).find((k) => r8d2187Level(k) >= 2)!
    expect(isR8D2187(hit)).toBe(true)
    expect(isR8D2187('nope')).toBe(false)
  })

  it('r8d2187Line 含文字', () => {
    const key = Object.keys(R8D2187)[0]
    expect(r8d2187Line(key)).toContain(r8d2187Of(key)!.text)
  })
})
