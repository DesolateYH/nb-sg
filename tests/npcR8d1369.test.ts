import { describe, it, expect } from 'vitest'
import { R8D1369, r8d1369Of, r8d1369Line, r8d1369Level, isR8D1369, r8d1369Ids } from '../shared/social/npcR8d1369'

describe('NPC 英勇念', () => {
  it('每人都有英勇念记录', () => {
    for (const key of Object.keys(R8D1369)) {
      const v = r8d1369Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1369Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1369)[0]
    const v = r8d1369Of(key)!
    v.text = '污染'
    expect(r8d1369Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1369Of(bad)).toBeNull()
      expect(r8d1369Line(bad)).toBe('')
      expect(r8d1369Level(bad)).toBe(0)
      expect(isR8D1369(bad)).toBe(false)
    }
  })

  it('r8d1369Ids 与表键一致', () => {
    expect(r8d1369Ids()).toEqual(Object.keys(R8D1369))
  })

  it('r8d1369Level / isR8D1369 一致', () => {
    for (const key of Object.keys(R8D1369)) expect(r8d1369Level(key)).toBe(r8d1369Of(key)!.level)
    const hit = Object.keys(R8D1369).find((k) => r8d1369Level(k) >= 4)!
    expect(isR8D1369(hit)).toBe(true)
    expect(isR8D1369('nope')).toBe(false)
  })

  it('r8d1369Line 含文字', () => {
    const key = Object.keys(R8D1369)[0]
    expect(r8d1369Line(key)).toContain(r8d1369Of(key)!.text)
  })
})
