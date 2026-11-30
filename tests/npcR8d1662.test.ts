import { describe, it, expect } from 'vitest'
import { R8D1662, r8d1662Of, r8d1662Line, r8d1662Level, isR8D1662, r8d1662Ids } from '../shared/social/npcR8d1662'

describe('NPC 诙谐识', () => {
  it('每人都有诙谐识记录', () => {
    for (const key of Object.keys(R8D1662)) {
      const v = r8d1662Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1662Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1662)[0]
    const v = r8d1662Of(key)!
    v.text = '污染'
    expect(r8d1662Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1662Of(bad)).toBeNull()
      expect(r8d1662Line(bad)).toBe('')
      expect(r8d1662Level(bad)).toBe(0)
      expect(isR8D1662(bad)).toBe(false)
    }
  })

  it('r8d1662Ids 与表键一致', () => {
    expect(r8d1662Ids()).toEqual(Object.keys(R8D1662))
  })

  it('r8d1662Level / isR8D1662 一致', () => {
    for (const key of Object.keys(R8D1662)) expect(r8d1662Level(key)).toBe(r8d1662Of(key)!.level)
    const hit = Object.keys(R8D1662).find((k) => r8d1662Level(k) >= 2)!
    expect(isR8D1662(hit)).toBe(true)
    expect(isR8D1662('nope')).toBe(false)
  })

  it('r8d1662Line 含文字', () => {
    const key = Object.keys(R8D1662)[0]
    expect(r8d1662Line(key)).toContain(r8d1662Of(key)!.text)
  })
})
