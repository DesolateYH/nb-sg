import { describe, it, expect } from 'vitest'
import { R8D0913, r8d0913Of, r8d0913Line, r8d0913Level, isR8D0913, r8d0913Ids } from '../shared/social/npcR8d0913'

describe('NPC 果断锋', () => {
  it('每人都有果断锋记录', () => {
    for (const key of Object.keys(R8D0913)) {
      const v = r8d0913Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0913Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0913)[0]
    const v = r8d0913Of(key)!
    v.text = '污染'
    expect(r8d0913Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0913Of(bad)).toBeNull()
      expect(r8d0913Line(bad)).toBe('')
      expect(r8d0913Level(bad)).toBe(0)
      expect(isR8D0913(bad)).toBe(false)
    }
  })

  it('r8d0913Ids 与表键一致', () => {
    expect(r8d0913Ids()).toEqual(Object.keys(R8D0913))
  })

  it('r8d0913Level / isR8D0913 一致', () => {
    for (const key of Object.keys(R8D0913)) expect(r8d0913Level(key)).toBe(r8d0913Of(key)!.level)
    const hit = Object.keys(R8D0913).find((k) => r8d0913Level(k) >= 3)!
    expect(isR8D0913(hit)).toBe(true)
    expect(isR8D0913('nope')).toBe(false)
  })

  it('r8d0913Line 含文字', () => {
    const key = Object.keys(R8D0913)[0]
    expect(r8d0913Line(key)).toContain(r8d0913Of(key)!.text)
  })
})
