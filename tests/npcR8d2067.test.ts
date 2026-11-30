import { describe, it, expect } from 'vitest'
import { R8D2067, r8d2067Of, r8d2067Line, r8d2067Level, isR8D2067, r8d2067Ids } from '../shared/social/npcR8d2067'

describe('NPC 自立风', () => {
  it('每人都有自立风记录', () => {
    for (const key of Object.keys(R8D2067)) {
      const v = r8d2067Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2067Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2067)[0]
    const v = r8d2067Of(key)!
    v.text = '污染'
    expect(r8d2067Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2067Of(bad)).toBeNull()
      expect(r8d2067Line(bad)).toBe('')
      expect(r8d2067Level(bad)).toBe(0)
      expect(isR8D2067(bad)).toBe(false)
    }
  })

  it('r8d2067Ids 与表键一致', () => {
    expect(r8d2067Ids()).toEqual(Object.keys(R8D2067))
  })

  it('r8d2067Level / isR8D2067 一致', () => {
    for (const key of Object.keys(R8D2067)) expect(r8d2067Level(key)).toBe(r8d2067Of(key)!.level)
    const hit = Object.keys(R8D2067).find((k) => r8d2067Level(k) >= 2)!
    expect(isR8D2067(hit)).toBe(true)
    expect(isR8D2067('nope')).toBe(false)
  })

  it('r8d2067Line 含文字', () => {
    const key = Object.keys(R8D2067)[0]
    expect(r8d2067Line(key)).toContain(r8d2067Of(key)!.text)
  })
})
