import { describe, it, expect } from 'vitest'
import { R8D1171, r8d1171Of, r8d1171Line, r8d1171Level, isR8D1171, r8d1171Ids } from '../shared/social/npcR8d1171'

describe('NPC 大胆情', () => {
  it('每人都有大胆情记录', () => {
    for (const key of Object.keys(R8D1171)) {
      const v = r8d1171Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1171Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1171)[0]
    const v = r8d1171Of(key)!
    v.text = '污染'
    expect(r8d1171Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1171Of(bad)).toBeNull()
      expect(r8d1171Line(bad)).toBe('')
      expect(r8d1171Level(bad)).toBe(0)
      expect(isR8D1171(bad)).toBe(false)
    }
  })

  it('r8d1171Ids 与表键一致', () => {
    expect(r8d1171Ids()).toEqual(Object.keys(R8D1171))
  })

  it('r8d1171Level / isR8D1171 一致', () => {
    for (const key of Object.keys(R8D1171)) expect(r8d1171Level(key)).toBe(r8d1171Of(key)!.level)
    const hit = Object.keys(R8D1171).find((k) => r8d1171Level(k) >= 1)!
    expect(isR8D1171(hit)).toBe(true)
    expect(isR8D1171('nope')).toBe(false)
  })

  it('r8d1171Line 含文字', () => {
    const key = Object.keys(R8D1171)[0]
    expect(r8d1171Line(key)).toContain(r8d1171Of(key)!.text)
  })
})
