import { describe, it, expect } from 'vitest'
import { R8D1969, r8d1969Of, r8d1969Line, r8d1969Level, isR8D1969, r8d1969Ids } from '../shared/social/npcR8d1969'

describe('NPC 英勇怀', () => {
  it('每人都有英勇怀记录', () => {
    for (const key of Object.keys(R8D1969)) {
      const v = r8d1969Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1969Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1969)[0]
    const v = r8d1969Of(key)!
    v.text = '污染'
    expect(r8d1969Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1969Of(bad)).toBeNull()
      expect(r8d1969Line(bad)).toBe('')
      expect(r8d1969Level(bad)).toBe(0)
      expect(isR8D1969(bad)).toBe(false)
    }
  })

  it('r8d1969Ids 与表键一致', () => {
    expect(r8d1969Ids()).toEqual(Object.keys(R8D1969))
  })

  it('r8d1969Level / isR8D1969 一致', () => {
    for (const key of Object.keys(R8D1969)) expect(r8d1969Level(key)).toBe(r8d1969Of(key)!.level)
    const hit = Object.keys(R8D1969).find((k) => r8d1969Level(k) >= 4)!
    expect(isR8D1969(hit)).toBe(true)
    expect(isR8D1969('nope')).toBe(false)
  })

  it('r8d1969Line 含文字', () => {
    const key = Object.keys(R8D1969)[0]
    expect(r8d1969Line(key)).toContain(r8d1969Of(key)!.text)
  })
})
