import { describe, it, expect } from 'vitest'
import { R8D2913, r8d2913Of, r8d2913Line, r8d2913Level, isR8D2913, r8d2913Ids } from '../shared/social/npcR8d2913'

describe('NPC 果断穆', () => {
  it('每人都有果断穆记录', () => {
    for (const key of Object.keys(R8D2913)) {
      const v = r8d2913Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2913Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2913)[0]
    const v = r8d2913Of(key)!
    v.text = '污染'
    expect(r8d2913Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2913Of(bad)).toBeNull()
      expect(r8d2913Line(bad)).toBe('')
      expect(r8d2913Level(bad)).toBe(0)
      expect(isR8D2913(bad)).toBe(false)
    }
  })

  it('r8d2913Ids 与表键一致', () => {
    expect(r8d2913Ids()).toEqual(Object.keys(R8D2913))
  })

  it('r8d2913Level / isR8D2913 一致', () => {
    for (const key of Object.keys(R8D2913)) expect(r8d2913Level(key)).toBe(r8d2913Of(key)!.level)
    const hit = Object.keys(R8D2913).find((k) => r8d2913Level(k) >= 3)!
    expect(isR8D2913(hit)).toBe(true)
    expect(isR8D2913('nope')).toBe(false)
  })

  it('r8d2913Line 含文字', () => {
    const key = Object.keys(R8D2913)[0]
    expect(r8d2913Line(key)).toContain(r8d2913Of(key)!.text)
  })
})
