import { describe, it, expect } from 'vitest'
import { R8D2277, r8d2277Of, r8d2277Line, r8d2277Level, isR8D2277, r8d2277Ids } from '../shared/social/npcR8d2277'

describe('NPC 坦率态', () => {
  it('每人都有坦率态记录', () => {
    for (const key of Object.keys(R8D2277)) {
      const v = r8d2277Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2277Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2277)[0]
    const v = r8d2277Of(key)!
    v.text = '污染'
    expect(r8d2277Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2277Of(bad)).toBeNull()
      expect(r8d2277Line(bad)).toBe('')
      expect(r8d2277Level(bad)).toBe(0)
      expect(isR8D2277(bad)).toBe(false)
    }
  })

  it('r8d2277Ids 与表键一致', () => {
    expect(r8d2277Ids()).toEqual(Object.keys(R8D2277))
  })

  it('r8d2277Level / isR8D2277 一致', () => {
    for (const key of Object.keys(R8D2277)) expect(r8d2277Level(key)).toBe(r8d2277Of(key)!.level)
    const hit = Object.keys(R8D2277).find((k) => r8d2277Level(k) >= 2)!
    expect(isR8D2277(hit)).toBe(true)
    expect(isR8D2277('nope')).toBe(false)
  })

  it('r8d2277Line 含文字', () => {
    const key = Object.keys(R8D2277)[0]
    expect(r8d2277Line(key)).toContain(r8d2277Of(key)!.text)
  })
})
