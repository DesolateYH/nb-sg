import { describe, it, expect } from 'vitest'
import { R8D0277, r8d0277Of, r8d0277Line, r8d0277Level, isR8D0277, r8d0277Ids } from '../shared/social/npcR8d0277'

describe('NPC 坦率性', () => {
  it('每人都有坦率性记录', () => {
    for (const key of Object.keys(R8D0277)) {
      const v = r8d0277Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0277Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0277)[0]
    const v = r8d0277Of(key)!
    v.text = '污染'
    expect(r8d0277Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0277Of(bad)).toBeNull()
      expect(r8d0277Line(bad)).toBe('')
      expect(r8d0277Level(bad)).toBe(0)
      expect(isR8D0277(bad)).toBe(false)
    }
  })

  it('r8d0277Ids 与表键一致', () => {
    expect(r8d0277Ids()).toEqual(Object.keys(R8D0277))
  })

  it('r8d0277Level / isR8D0277 一致', () => {
    for (const key of Object.keys(R8D0277)) expect(r8d0277Level(key)).toBe(r8d0277Of(key)!.level)
    const hit = Object.keys(R8D0277).find((k) => r8d0277Level(k) >= 2)!
    expect(isR8D0277(hit)).toBe(true)
    expect(isR8D0277('nope')).toBe(false)
  })

  it('r8d0277Line 含文字', () => {
    const key = Object.keys(R8D0277)[0]
    expect(r8d0277Line(key)).toContain(r8d0277Of(key)!.text)
  })
})
