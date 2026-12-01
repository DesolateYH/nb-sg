import { describe, it, expect } from 'vitest'
import { R8D2406, r8d2406Of, r8d2406Line, r8d2406Level, isR8D2406, r8d2406Ids } from '../shared/social/npcR8d2406'

describe('NPC 果敢魄', () => {
  it('每人都有果敢魄记录', () => {
    for (const key of Object.keys(R8D2406)) {
      const v = r8d2406Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2406Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2406)[0]
    const v = r8d2406Of(key)!
    v.text = '污染'
    expect(r8d2406Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2406Of(bad)).toBeNull()
      expect(r8d2406Line(bad)).toBe('')
      expect(r8d2406Level(bad)).toBe(0)
      expect(isR8D2406(bad)).toBe(false)
    }
  })

  it('r8d2406Ids 与表键一致', () => {
    expect(r8d2406Ids()).toEqual(Object.keys(R8D2406))
  })

  it('r8d2406Level / isR8D2406 一致', () => {
    for (const key of Object.keys(R8D2406)) expect(r8d2406Level(key)).toBe(r8d2406Of(key)!.level)
    const hit = Object.keys(R8D2406).find((k) => r8d2406Level(k) >= 1)!
    expect(isR8D2406(hit)).toBe(true)
    expect(isR8D2406('nope')).toBe(false)
  })

  it('r8d2406Line 含文字', () => {
    const key = Object.keys(R8D2406)[0]
    expect(r8d2406Line(key)).toContain(r8d2406Of(key)!.text)
  })
})
