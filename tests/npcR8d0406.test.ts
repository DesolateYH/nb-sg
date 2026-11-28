import { describe, it, expect } from 'vitest'
import { R8D0406, r8d0406Of, r8d0406Line, r8d0406Level, isR8D0406, r8d0406Ids } from '../shared/social/npcR8d0406'

describe('NPC 果敢气', () => {
  it('每人都有果敢气记录', () => {
    for (const key of Object.keys(R8D0406)) {
      const v = r8d0406Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0406Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0406)[0]
    const v = r8d0406Of(key)!
    v.text = '污染'
    expect(r8d0406Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0406Of(bad)).toBeNull()
      expect(r8d0406Line(bad)).toBe('')
      expect(r8d0406Level(bad)).toBe(0)
      expect(isR8D0406(bad)).toBe(false)
    }
  })

  it('r8d0406Ids 与表键一致', () => {
    expect(r8d0406Ids()).toEqual(Object.keys(R8D0406))
  })

  it('r8d0406Level / isR8D0406 一致', () => {
    for (const key of Object.keys(R8D0406)) expect(r8d0406Level(key)).toBe(r8d0406Of(key)!.level)
    const hit = Object.keys(R8D0406).find((k) => r8d0406Level(k) >= 1)!
    expect(isR8D0406(hit)).toBe(true)
    expect(isR8D0406('nope')).toBe(false)
  })

  it('r8d0406Line 含文字', () => {
    const key = Object.keys(R8D0406)[0]
    expect(r8d0406Line(key)).toContain(r8d0406Of(key)!.text)
  })
})
