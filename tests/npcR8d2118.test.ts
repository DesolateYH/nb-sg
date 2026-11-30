import { describe, it, expect } from 'vitest'
import { R8D2118, r8d2118Of, r8d2118Line, r8d2118Level, isR8D2118, r8d2118Ids } from '../shared/social/npcR8d2118'

describe('NPC 勤勉姿', () => {
  it('每人都有勤勉姿记录', () => {
    for (const key of Object.keys(R8D2118)) {
      const v = r8d2118Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2118Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2118)[0]
    const v = r8d2118Of(key)!
    v.text = '污染'
    expect(r8d2118Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2118Of(bad)).toBeNull()
      expect(r8d2118Line(bad)).toBe('')
      expect(r8d2118Level(bad)).toBe(0)
      expect(isR8D2118(bad)).toBe(false)
    }
  })

  it('r8d2118Ids 与表键一致', () => {
    expect(r8d2118Ids()).toEqual(Object.keys(R8D2118))
  })

  it('r8d2118Level / isR8D2118 一致', () => {
    for (const key of Object.keys(R8D2118)) expect(r8d2118Level(key)).toBe(r8d2118Of(key)!.level)
    const hit = Object.keys(R8D2118).find((k) => r8d2118Level(k) >= 3)!
    expect(isR8D2118(hit)).toBe(true)
    expect(isR8D2118('nope')).toBe(false)
  })

  it('r8d2118Line 含文字', () => {
    const key = Object.keys(R8D2118)[0]
    expect(r8d2118Line(key)).toContain(r8d2118Of(key)!.text)
  })
})
