import { describe, it, expect } from 'vitest'
import { R8D0662, r8d0662Of, r8d0662Line, r8d0662Level, isR8D0662, r8d0662Ids } from '../shared/social/npcR8d0662'

describe('NPC 诙谐韵', () => {
  it('每人都有诙谐韵记录', () => {
    for (const key of Object.keys(R8D0662)) {
      const v = r8d0662Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0662Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0662)[0]
    const v = r8d0662Of(key)!
    v.text = '污染'
    expect(r8d0662Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0662Of(bad)).toBeNull()
      expect(r8d0662Line(bad)).toBe('')
      expect(r8d0662Level(bad)).toBe(0)
      expect(isR8D0662(bad)).toBe(false)
    }
  })

  it('r8d0662Ids 与表键一致', () => {
    expect(r8d0662Ids()).toEqual(Object.keys(R8D0662))
  })

  it('r8d0662Level / isR8D0662 一致', () => {
    for (const key of Object.keys(R8D0662)) expect(r8d0662Level(key)).toBe(r8d0662Of(key)!.level)
    const hit = Object.keys(R8D0662).find((k) => r8d0662Level(k) >= 2)!
    expect(isR8D0662(hit)).toBe(true)
    expect(isR8D0662('nope')).toBe(false)
  })

  it('r8d0662Line 含文字', () => {
    const key = Object.keys(R8D0662)[0]
    expect(r8d0662Line(key)).toContain(r8d0662Of(key)!.text)
  })
})
