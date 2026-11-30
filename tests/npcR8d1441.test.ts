import { describe, it, expect } from 'vitest'
import { R8D1441, r8d1441Of, r8d1441Line, r8d1441Level, isR8D1441, r8d1441Ids } from '../shared/social/npcR8d1441'

describe('NPC 谦逊思', () => {
  it('每人都有谦逊思记录', () => {
    for (const key of Object.keys(R8D1441)) {
      const v = r8d1441Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1441Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1441)[0]
    const v = r8d1441Of(key)!
    v.text = '污染'
    expect(r8d1441Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1441Of(bad)).toBeNull()
      expect(r8d1441Line(bad)).toBe('')
      expect(r8d1441Level(bad)).toBe(0)
      expect(isR8D1441(bad)).toBe(false)
    }
  })

  it('r8d1441Ids 与表键一致', () => {
    expect(r8d1441Ids()).toEqual(Object.keys(R8D1441))
  })

  it('r8d1441Level / isR8D1441 一致', () => {
    for (const key of Object.keys(R8D1441)) expect(r8d1441Level(key)).toBe(r8d1441Of(key)!.level)
    const hit = Object.keys(R8D1441).find((k) => r8d1441Level(k) >= 1)!
    expect(isR8D1441(hit)).toBe(true)
    expect(isR8D1441('nope')).toBe(false)
  })

  it('r8d1441Line 含文字', () => {
    const key = Object.keys(R8D1441)[0]
    expect(r8d1441Line(key)).toContain(r8d1441Of(key)!.text)
  })
})
