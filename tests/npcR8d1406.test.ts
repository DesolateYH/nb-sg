import { describe, it, expect } from 'vitest'
import { R8D1406, r8d1406Of, r8d1406Line, r8d1406Level, isR8D1406, r8d1406Ids } from '../shared/social/npcR8d1406'

describe('NPC 果敢思', () => {
  it('每人都有果敢思记录', () => {
    for (const key of Object.keys(R8D1406)) {
      const v = r8d1406Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1406Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1406)[0]
    const v = r8d1406Of(key)!
    v.text = '污染'
    expect(r8d1406Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1406Of(bad)).toBeNull()
      expect(r8d1406Line(bad)).toBe('')
      expect(r8d1406Level(bad)).toBe(0)
      expect(isR8D1406(bad)).toBe(false)
    }
  })

  it('r8d1406Ids 与表键一致', () => {
    expect(r8d1406Ids()).toEqual(Object.keys(R8D1406))
  })

  it('r8d1406Level / isR8D1406 一致', () => {
    for (const key of Object.keys(R8D1406)) expect(r8d1406Level(key)).toBe(r8d1406Of(key)!.level)
    const hit = Object.keys(R8D1406).find((k) => r8d1406Level(k) >= 1)!
    expect(isR8D1406(hit)).toBe(true)
    expect(isR8D1406('nope')).toBe(false)
  })

  it('r8d1406Line 含文字', () => {
    const key = Object.keys(R8D1406)[0]
    expect(r8d1406Line(key)).toContain(r8d1406Of(key)!.text)
  })
})
