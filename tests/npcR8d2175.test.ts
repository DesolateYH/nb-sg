import { describe, it, expect } from 'vitest'
import { R8D2175, r8d2175Of, r8d2175Line, r8d2175Level, isR8D2175, r8d2175Ids } from '../shared/social/npcR8d2175'

describe('NPC 豪放姿', () => {
  it('每人都有豪放姿记录', () => {
    for (const key of Object.keys(R8D2175)) {
      const v = r8d2175Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2175Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2175)[0]
    const v = r8d2175Of(key)!
    v.text = '污染'
    expect(r8d2175Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2175Of(bad)).toBeNull()
      expect(r8d2175Line(bad)).toBe('')
      expect(r8d2175Level(bad)).toBe(0)
      expect(isR8D2175(bad)).toBe(false)
    }
  })

  it('r8d2175Ids 与表键一致', () => {
    expect(r8d2175Ids()).toEqual(Object.keys(R8D2175))
  })

  it('r8d2175Level / isR8D2175 一致', () => {
    for (const key of Object.keys(R8D2175)) expect(r8d2175Level(key)).toBe(r8d2175Of(key)!.level)
    const hit = Object.keys(R8D2175).find((k) => r8d2175Level(k) >= 5)!
    expect(isR8D2175(hit)).toBe(true)
    expect(isR8D2175('nope')).toBe(false)
  })

  it('r8d2175Line 含文字', () => {
    const key = Object.keys(R8D2175)[0]
    expect(r8d2175Line(key)).toContain(r8d2175Of(key)!.text)
  })
})
