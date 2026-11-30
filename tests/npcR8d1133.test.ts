import { describe, it, expect } from 'vitest'
import { R8D1133, r8d1133Of, r8d1133Line, r8d1133Level, isR8D1133, r8d1133Ids } from '../shared/social/npcR8d1133'

describe('NPC 开朗情', () => {
  it('每人都有开朗情记录', () => {
    for (const key of Object.keys(R8D1133)) {
      const v = r8d1133Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1133Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1133)[0]
    const v = r8d1133Of(key)!
    v.text = '污染'
    expect(r8d1133Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1133Of(bad)).toBeNull()
      expect(r8d1133Line(bad)).toBe('')
      expect(r8d1133Level(bad)).toBe(0)
      expect(isR8D1133(bad)).toBe(false)
    }
  })

  it('r8d1133Ids 与表键一致', () => {
    expect(r8d1133Ids()).toEqual(Object.keys(R8D1133))
  })

  it('r8d1133Level / isR8D1133 一致', () => {
    for (const key of Object.keys(R8D1133)) expect(r8d1133Level(key)).toBe(r8d1133Of(key)!.level)
    const hit = Object.keys(R8D1133).find((k) => r8d1133Level(k) >= 3)!
    expect(isR8D1133(hit)).toBe(true)
    expect(isR8D1133('nope')).toBe(false)
  })

  it('r8d1133Line 含文字', () => {
    const key = Object.keys(R8D1133)[0]
    expect(r8d1133Line(key)).toContain(r8d1133Of(key)!.text)
  })
})
