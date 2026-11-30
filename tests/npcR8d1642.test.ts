import { describe, it, expect } from 'vitest'
import { R8D1642, r8d1642Of, r8d1642Line, r8d1642Level, isR8D1642, r8d1642Ids } from '../shared/social/npcR8d1642'

describe('NPC 虚心识', () => {
  it('每人都有虚心识记录', () => {
    for (const key of Object.keys(R8D1642)) {
      const v = r8d1642Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1642Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1642)[0]
    const v = r8d1642Of(key)!
    v.text = '污染'
    expect(r8d1642Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1642Of(bad)).toBeNull()
      expect(r8d1642Line(bad)).toBe('')
      expect(r8d1642Level(bad)).toBe(0)
      expect(isR8D1642(bad)).toBe(false)
    }
  })

  it('r8d1642Ids 与表键一致', () => {
    expect(r8d1642Ids()).toEqual(Object.keys(R8D1642))
  })

  it('r8d1642Level / isR8D1642 一致', () => {
    for (const key of Object.keys(R8D1642)) expect(r8d1642Level(key)).toBe(r8d1642Of(key)!.level)
    const hit = Object.keys(R8D1642).find((k) => r8d1642Level(k) >= 2)!
    expect(isR8D1642(hit)).toBe(true)
    expect(isR8D1642('nope')).toBe(false)
  })

  it('r8d1642Line 含文字', () => {
    const key = Object.keys(R8D1642)[0]
    expect(r8d1642Line(key)).toContain(r8d1642Of(key)!.text)
  })
})
