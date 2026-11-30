import { describe, it, expect } from 'vitest'
import { R8D1277, r8d1277Of, r8d1277Line, r8d1277Level, isR8D1277, r8d1277Ids } from '../shared/social/npcR8d1277'

describe('NPC 坦率意', () => {
  it('每人都有坦率意记录', () => {
    for (const key of Object.keys(R8D1277)) {
      const v = r8d1277Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1277Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1277)[0]
    const v = r8d1277Of(key)!
    v.text = '污染'
    expect(r8d1277Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1277Of(bad)).toBeNull()
      expect(r8d1277Line(bad)).toBe('')
      expect(r8d1277Level(bad)).toBe(0)
      expect(isR8D1277(bad)).toBe(false)
    }
  })

  it('r8d1277Ids 与表键一致', () => {
    expect(r8d1277Ids()).toEqual(Object.keys(R8D1277))
  })

  it('r8d1277Level / isR8D1277 一致', () => {
    for (const key of Object.keys(R8D1277)) expect(r8d1277Level(key)).toBe(r8d1277Of(key)!.level)
    const hit = Object.keys(R8D1277).find((k) => r8d1277Level(k) >= 2)!
    expect(isR8D1277(hit)).toBe(true)
    expect(isR8D1277('nope')).toBe(false)
  })

  it('r8d1277Line 含文字', () => {
    const key = Object.keys(R8D1277)[0]
    expect(r8d1277Line(key)).toContain(r8d1277Of(key)!.text)
  })
})
