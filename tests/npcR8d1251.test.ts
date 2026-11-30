import { describe, it, expect } from 'vitest'
import { R8D1251, r8d1251Of, r8d1251Line, r8d1251Level, isR8D1251, r8d1251Ids } from '../shared/social/npcR8d1251'

describe('NPC 正直意', () => {
  it('每人都有正直意记录', () => {
    for (const key of Object.keys(R8D1251)) {
      const v = r8d1251Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1251Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1251)[0]
    const v = r8d1251Of(key)!
    v.text = '污染'
    expect(r8d1251Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1251Of(bad)).toBeNull()
      expect(r8d1251Line(bad)).toBe('')
      expect(r8d1251Level(bad)).toBe(0)
      expect(isR8D1251(bad)).toBe(false)
    }
  })

  it('r8d1251Ids 与表键一致', () => {
    expect(r8d1251Ids()).toEqual(Object.keys(R8D1251))
  })

  it('r8d1251Level / isR8D1251 一致', () => {
    for (const key of Object.keys(R8D1251)) expect(r8d1251Level(key)).toBe(r8d1251Of(key)!.level)
    const hit = Object.keys(R8D1251).find((k) => r8d1251Level(k) >= 1)!
    expect(isR8D1251(hit)).toBe(true)
    expect(isR8D1251('nope')).toBe(false)
  })

  it('r8d1251Line 含文字', () => {
    const key = Object.keys(R8D1251)[0]
    expect(r8d1251Line(key)).toContain(r8d1251Of(key)!.text)
  })
})
