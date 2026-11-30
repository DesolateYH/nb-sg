import { describe, it, expect } from 'vitest'
import { R8D1131, r8d1131Of, r8d1131Line, r8d1131Level, isR8D1131, r8d1131Ids } from '../shared/social/npcR8d1131'

describe('NPC 热忱情', () => {
  it('每人都有热忱情记录', () => {
    for (const key of Object.keys(R8D1131)) {
      const v = r8d1131Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1131Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1131)[0]
    const v = r8d1131Of(key)!
    v.text = '污染'
    expect(r8d1131Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1131Of(bad)).toBeNull()
      expect(r8d1131Line(bad)).toBe('')
      expect(r8d1131Level(bad)).toBe(0)
      expect(isR8D1131(bad)).toBe(false)
    }
  })

  it('r8d1131Ids 与表键一致', () => {
    expect(r8d1131Ids()).toEqual(Object.keys(R8D1131))
  })

  it('r8d1131Level / isR8D1131 一致', () => {
    for (const key of Object.keys(R8D1131)) expect(r8d1131Level(key)).toBe(r8d1131Of(key)!.level)
    const hit = Object.keys(R8D1131).find((k) => r8d1131Level(k) >= 1)!
    expect(isR8D1131(hit)).toBe(true)
    expect(isR8D1131('nope')).toBe(false)
  })

  it('r8d1131Line 含文字', () => {
    const key = Object.keys(R8D1131)[0]
    expect(r8d1131Line(key)).toContain(r8d1131Of(key)!.text)
  })
})
