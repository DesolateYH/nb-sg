import { describe, it, expect } from 'vitest'
import { R8D2680, r8d2680Of, r8d2680Line, r8d2680Level, isR8D2680, r8d2680Ids } from '../shared/social/npcR8d2680'

describe('NPC 温柔韧', () => {
  it('每人都有温柔韧记录', () => {
    for (const key of Object.keys(R8D2680)) {
      const v = r8d2680Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2680Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2680)[0]
    const v = r8d2680Of(key)!
    v.text = '污染'
    expect(r8d2680Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2680Of(bad)).toBeNull()
      expect(r8d2680Line(bad)).toBe('')
      expect(r8d2680Level(bad)).toBe(0)
      expect(isR8D2680(bad)).toBe(false)
    }
  })

  it('r8d2680Ids 与表键一致', () => {
    expect(r8d2680Ids()).toEqual(Object.keys(R8D2680))
  })

  it('r8d2680Level / isR8D2680 一致', () => {
    for (const key of Object.keys(R8D2680)) expect(r8d2680Level(key)).toBe(r8d2680Of(key)!.level)
    const hit = Object.keys(R8D2680).find((k) => r8d2680Level(k) >= 5)!
    expect(isR8D2680(hit)).toBe(true)
    expect(isR8D2680('nope')).toBe(false)
  })

  it('r8d2680Line 含文字', () => {
    const key = Object.keys(R8D2680)[0]
    expect(r8d2680Line(key)).toContain(r8d2680Of(key)!.text)
  })
})
