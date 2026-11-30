import { describe, it, expect } from 'vitest'
import { R8D1980, r8d1980Of, r8d1980Line, r8d1980Level, isR8D1980, r8d1980Ids } from '../shared/social/npcR8d1980'

describe('NPC 温柔怀', () => {
  it('每人都有温柔怀记录', () => {
    for (const key of Object.keys(R8D1980)) {
      const v = r8d1980Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1980Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1980)[0]
    const v = r8d1980Of(key)!
    v.text = '污染'
    expect(r8d1980Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1980Of(bad)).toBeNull()
      expect(r8d1980Line(bad)).toBe('')
      expect(r8d1980Level(bad)).toBe(0)
      expect(isR8D1980(bad)).toBe(false)
    }
  })

  it('r8d1980Ids 与表键一致', () => {
    expect(r8d1980Ids()).toEqual(Object.keys(R8D1980))
  })

  it('r8d1980Level / isR8D1980 一致', () => {
    for (const key of Object.keys(R8D1980)) expect(r8d1980Level(key)).toBe(r8d1980Of(key)!.level)
    const hit = Object.keys(R8D1980).find((k) => r8d1980Level(k) >= 5)!
    expect(isR8D1980(hit)).toBe(true)
    expect(isR8D1980('nope')).toBe(false)
  })

  it('r8d1980Line 含文字', () => {
    const key = Object.keys(R8D1980)[0]
    expect(r8d1980Line(key)).toContain(r8d1980Of(key)!.text)
  })
})
