import { describe, it, expect } from 'vitest'
import { R8D1067, r8d1067Of, r8d1067Line, r8d1067Level, isR8D1067, r8d1067Ids } from '../shared/social/npcR8d1067'

describe('NPC 自立志', () => {
  it('每人都有自立志记录', () => {
    for (const key of Object.keys(R8D1067)) {
      const v = r8d1067Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1067Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1067)[0]
    const v = r8d1067Of(key)!
    v.text = '污染'
    expect(r8d1067Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1067Of(bad)).toBeNull()
      expect(r8d1067Line(bad)).toBe('')
      expect(r8d1067Level(bad)).toBe(0)
      expect(isR8D1067(bad)).toBe(false)
    }
  })

  it('r8d1067Ids 与表键一致', () => {
    expect(r8d1067Ids()).toEqual(Object.keys(R8D1067))
  })

  it('r8d1067Level / isR8D1067 一致', () => {
    for (const key of Object.keys(R8D1067)) expect(r8d1067Level(key)).toBe(r8d1067Of(key)!.level)
    const hit = Object.keys(R8D1067).find((k) => r8d1067Level(k) >= 2)!
    expect(isR8D1067(hit)).toBe(true)
    expect(isR8D1067('nope')).toBe(false)
  })

  it('r8d1067Line 含文字', () => {
    const key = Object.keys(R8D1067)[0]
    expect(r8d1067Line(key)).toContain(r8d1067Of(key)!.text)
  })
})
