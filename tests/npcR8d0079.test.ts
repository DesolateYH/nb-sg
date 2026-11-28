import { describe, it, expect } from 'vitest'
import { R8D0079, r8d0079Of, r8d0079Line, r8d0079Level, isR8D0079, r8d0079Ids } from '../shared/social/npcR8d0079'

describe('NPC 细腻度', () => {
  it('每人都有细腻度记录', () => {
    for (const key of Object.keys(R8D0079)) {
      const v = r8d0079Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0079Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0079)[0]
    const v = r8d0079Of(key)!
    v.text = '污染'
    expect(r8d0079Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0079Of(bad)).toBeNull()
      expect(r8d0079Line(bad)).toBe('')
      expect(r8d0079Level(bad)).toBe(0)
      expect(isR8D0079(bad)).toBe(false)
    }
  })

  it('r8d0079Ids 与表键一致', () => {
    expect(r8d0079Ids()).toEqual(Object.keys(R8D0079))
  })

  it('r8d0079Level / isR8D0079 一致', () => {
    for (const key of Object.keys(R8D0079)) expect(r8d0079Level(key)).toBe(r8d0079Of(key)!.level)
    const hit = Object.keys(R8D0079).find((k) => r8d0079Level(k) >= 4)!
    expect(isR8D0079(hit)).toBe(true)
    expect(isR8D0079('nope')).toBe(false)
  })

  it('r8d0079Line 含文字', () => {
    const key = Object.keys(R8D0079)[0]
    expect(r8d0079Line(key)).toContain(r8d0079Of(key)!.text)
  })
})
