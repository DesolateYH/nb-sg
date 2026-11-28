import { describe, it, expect } from 'vitest'
import { R8D0369, r8d0369Of, r8d0369Line, r8d0369Level, isR8D0369, r8d0369Ids } from '../shared/social/npcR8d0369'

describe('NPC 英勇心', () => {
  it('每人都有英勇心记录', () => {
    for (const key of Object.keys(R8D0369)) {
      const v = r8d0369Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0369Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0369)[0]
    const v = r8d0369Of(key)!
    v.text = '污染'
    expect(r8d0369Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0369Of(bad)).toBeNull()
      expect(r8d0369Line(bad)).toBe('')
      expect(r8d0369Level(bad)).toBe(0)
      expect(isR8D0369(bad)).toBe(false)
    }
  })

  it('r8d0369Ids 与表键一致', () => {
    expect(r8d0369Ids()).toEqual(Object.keys(R8D0369))
  })

  it('r8d0369Level / isR8D0369 一致', () => {
    for (const key of Object.keys(R8D0369)) expect(r8d0369Level(key)).toBe(r8d0369Of(key)!.level)
    const hit = Object.keys(R8D0369).find((k) => r8d0369Level(k) >= 4)!
    expect(isR8D0369(hit)).toBe(true)
    expect(isR8D0369('nope')).toBe(false)
  })

  it('r8d0369Line 含文字', () => {
    const key = Object.keys(R8D0369)[0]
    expect(r8d0369Line(key)).toContain(r8d0369Of(key)!.text)
  })
})
