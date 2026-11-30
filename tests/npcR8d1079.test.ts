import { describe, it, expect } from 'vitest'
import { R8D1079, r8d1079Of, r8d1079Line, r8d1079Level, isR8D1079, r8d1079Ids } from '../shared/social/npcR8d1079'

describe('NPC 细腻志', () => {
  it('每人都有细腻志记录', () => {
    for (const key of Object.keys(R8D1079)) {
      const v = r8d1079Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1079Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1079)[0]
    const v = r8d1079Of(key)!
    v.text = '污染'
    expect(r8d1079Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1079Of(bad)).toBeNull()
      expect(r8d1079Line(bad)).toBe('')
      expect(r8d1079Level(bad)).toBe(0)
      expect(isR8D1079(bad)).toBe(false)
    }
  })

  it('r8d1079Ids 与表键一致', () => {
    expect(r8d1079Ids()).toEqual(Object.keys(R8D1079))
  })

  it('r8d1079Level / isR8D1079 一致', () => {
    for (const key of Object.keys(R8D1079)) expect(r8d1079Level(key)).toBe(r8d1079Of(key)!.level)
    const hit = Object.keys(R8D1079).find((k) => r8d1079Level(k) >= 4)!
    expect(isR8D1079(hit)).toBe(true)
    expect(isR8D1079('nope')).toBe(false)
  })

  it('r8d1079Line 含文字', () => {
    const key = Object.keys(R8D1079)[0]
    expect(r8d1079Line(key)).toContain(r8d1079Of(key)!.text)
  })
})
