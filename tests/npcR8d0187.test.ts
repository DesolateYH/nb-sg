import { describe, it, expect } from 'vitest'
import { R8D0187, r8d0187Of, r8d0187Line, r8d0187Level, isR8D0187, r8d0187Ids } from '../shared/social/npcR8d0187'

describe('NPC 廉洁感', () => {
  it('每人都有廉洁感记录', () => {
    for (const key of Object.keys(R8D0187)) {
      const v = r8d0187Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0187Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0187)[0]
    const v = r8d0187Of(key)!
    v.text = '污染'
    expect(r8d0187Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0187Of(bad)).toBeNull()
      expect(r8d0187Line(bad)).toBe('')
      expect(r8d0187Level(bad)).toBe(0)
      expect(isR8D0187(bad)).toBe(false)
    }
  })

  it('r8d0187Ids 与表键一致', () => {
    expect(r8d0187Ids()).toEqual(Object.keys(R8D0187))
  })

  it('r8d0187Level / isR8D0187 一致', () => {
    for (const key of Object.keys(R8D0187)) expect(r8d0187Level(key)).toBe(r8d0187Of(key)!.level)
    const hit = Object.keys(R8D0187).find((k) => r8d0187Level(k) >= 2)!
    expect(isR8D0187(hit)).toBe(true)
    expect(isR8D0187('nope')).toBe(false)
  })

  it('r8d0187Line 含文字', () => {
    const key = Object.keys(R8D0187)[0]
    expect(r8d0187Line(key)).toContain(r8d0187Of(key)!.text)
  })
})
