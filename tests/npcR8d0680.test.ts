import { describe, it, expect } from 'vitest'
import { R8D0680, r8d0680Of, r8d0680Line, r8d0680Level, isR8D0680, r8d0680Ids } from '../shared/social/npcR8d0680'

describe('NPC 温柔韵', () => {
  it('每人都有温柔韵记录', () => {
    for (const key of Object.keys(R8D0680)) {
      const v = r8d0680Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0680Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0680)[0]
    const v = r8d0680Of(key)!
    v.text = '污染'
    expect(r8d0680Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0680Of(bad)).toBeNull()
      expect(r8d0680Line(bad)).toBe('')
      expect(r8d0680Level(bad)).toBe(0)
      expect(isR8D0680(bad)).toBe(false)
    }
  })

  it('r8d0680Ids 与表键一致', () => {
    expect(r8d0680Ids()).toEqual(Object.keys(R8D0680))
  })

  it('r8d0680Level / isR8D0680 一致', () => {
    for (const key of Object.keys(R8D0680)) expect(r8d0680Level(key)).toBe(r8d0680Of(key)!.level)
    const hit = Object.keys(R8D0680).find((k) => r8d0680Level(k) >= 5)!
    expect(isR8D0680(hit)).toBe(true)
    expect(isR8D0680('nope')).toBe(false)
  })

  it('r8d0680Line 含文字', () => {
    const key = Object.keys(R8D0680)[0]
    expect(r8d0680Line(key)).toContain(r8d0680Of(key)!.text)
  })
})
