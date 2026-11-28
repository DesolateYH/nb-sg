import { describe, it, expect } from 'vitest'
import { R8D0067, r8d0067Of, r8d0067Line, r8d0067Level, isR8D0067, r8d0067Ids } from '../shared/social/npcR8d0067'

describe('NPC 自立度', () => {
  it('每人都有自立度记录', () => {
    for (const key of Object.keys(R8D0067)) {
      const v = r8d0067Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0067Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0067)[0]
    const v = r8d0067Of(key)!
    v.text = '污染'
    expect(r8d0067Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0067Of(bad)).toBeNull()
      expect(r8d0067Line(bad)).toBe('')
      expect(r8d0067Level(bad)).toBe(0)
      expect(isR8D0067(bad)).toBe(false)
    }
  })

  it('r8d0067Ids 与表键一致', () => {
    expect(r8d0067Ids()).toEqual(Object.keys(R8D0067))
  })

  it('r8d0067Level / isR8D0067 一致', () => {
    for (const key of Object.keys(R8D0067)) expect(r8d0067Level(key)).toBe(r8d0067Of(key)!.level)
    const hit = Object.keys(R8D0067).find((k) => r8d0067Level(k) >= 2)!
    expect(isR8D0067(hit)).toBe(true)
    expect(isR8D0067('nope')).toBe(false)
  })

  it('r8d0067Line 含文字', () => {
    const key = Object.keys(R8D0067)[0]
    expect(r8d0067Line(key)).toContain(r8d0067Of(key)!.text)
  })
})
