import { describe, it, expect } from 'vitest'
import { R8D0118, r8d0118Of, r8d0118Line, r8d0118Level, isR8D0118, r8d0118Ids } from '../shared/social/npcR8d0118'

describe('NPC 勤勉感', () => {
  it('每人都有勤勉感记录', () => {
    for (const key of Object.keys(R8D0118)) {
      const v = r8d0118Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0118Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0118)[0]
    const v = r8d0118Of(key)!
    v.text = '污染'
    expect(r8d0118Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0118Of(bad)).toBeNull()
      expect(r8d0118Line(bad)).toBe('')
      expect(r8d0118Level(bad)).toBe(0)
      expect(isR8D0118(bad)).toBe(false)
    }
  })

  it('r8d0118Ids 与表键一致', () => {
    expect(r8d0118Ids()).toEqual(Object.keys(R8D0118))
  })

  it('r8d0118Level / isR8D0118 一致', () => {
    for (const key of Object.keys(R8D0118)) expect(r8d0118Level(key)).toBe(r8d0118Of(key)!.level)
    const hit = Object.keys(R8D0118).find((k) => r8d0118Level(k) >= 3)!
    expect(isR8D0118(hit)).toBe(true)
    expect(isR8D0118('nope')).toBe(false)
  })

  it('r8d0118Line 含文字', () => {
    const key = Object.keys(R8D0118)[0]
    expect(r8d0118Line(key)).toContain(r8d0118Of(key)!.text)
  })
})
