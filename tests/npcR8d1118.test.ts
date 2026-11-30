import { describe, it, expect } from 'vitest'
import { R8D1118, r8d1118Of, r8d1118Line, r8d1118Level, isR8D1118, r8d1118Ids } from '../shared/social/npcR8d1118'

describe('NPC 勤勉情', () => {
  it('每人都有勤勉情记录', () => {
    for (const key of Object.keys(R8D1118)) {
      const v = r8d1118Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1118Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1118)[0]
    const v = r8d1118Of(key)!
    v.text = '污染'
    expect(r8d1118Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1118Of(bad)).toBeNull()
      expect(r8d1118Line(bad)).toBe('')
      expect(r8d1118Level(bad)).toBe(0)
      expect(isR8D1118(bad)).toBe(false)
    }
  })

  it('r8d1118Ids 与表键一致', () => {
    expect(r8d1118Ids()).toEqual(Object.keys(R8D1118))
  })

  it('r8d1118Level / isR8D1118 一致', () => {
    for (const key of Object.keys(R8D1118)) expect(r8d1118Level(key)).toBe(r8d1118Of(key)!.level)
    const hit = Object.keys(R8D1118).find((k) => r8d1118Level(k) >= 3)!
    expect(isR8D1118(hit)).toBe(true)
    expect(isR8D1118('nope')).toBe(false)
  })

  it('r8d1118Line 含文字', () => {
    const key = Object.keys(R8D1118)[0]
    expect(r8d1118Line(key)).toContain(r8d1118Of(key)!.text)
  })
})
