import { describe, it, expect } from 'vitest'
import { R8D1680, r8d1680Of, r8d1680Line, r8d1680Level, isR8D1680, r8d1680Ids } from '../shared/social/npcR8d1680'

describe('NPC 温柔识', () => {
  it('每人都有温柔识记录', () => {
    for (const key of Object.keys(R8D1680)) {
      const v = r8d1680Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1680Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1680)[0]
    const v = r8d1680Of(key)!
    v.text = '污染'
    expect(r8d1680Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1680Of(bad)).toBeNull()
      expect(r8d1680Line(bad)).toBe('')
      expect(r8d1680Level(bad)).toBe(0)
      expect(isR8D1680(bad)).toBe(false)
    }
  })

  it('r8d1680Ids 与表键一致', () => {
    expect(r8d1680Ids()).toEqual(Object.keys(R8D1680))
  })

  it('r8d1680Level / isR8D1680 一致', () => {
    for (const key of Object.keys(R8D1680)) expect(r8d1680Level(key)).toBe(r8d1680Of(key)!.level)
    const hit = Object.keys(R8D1680).find((k) => r8d1680Level(k) >= 5)!
    expect(isR8D1680(hit)).toBe(true)
    expect(isR8D1680('nope')).toBe(false)
  })

  it('r8d1680Line 含文字', () => {
    const key = Object.keys(R8D1680)[0]
    expect(r8d1680Line(key)).toContain(r8d1680Of(key)!.text)
  })
})
