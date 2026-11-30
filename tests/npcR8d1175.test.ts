import { describe, it, expect } from 'vitest'
import { R8D1175, r8d1175Of, r8d1175Line, r8d1175Level, isR8D1175, r8d1175Ids } from '../shared/social/npcR8d1175'

describe('NPC 豪放情', () => {
  it('每人都有豪放情记录', () => {
    for (const key of Object.keys(R8D1175)) {
      const v = r8d1175Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1175Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1175)[0]
    const v = r8d1175Of(key)!
    v.text = '污染'
    expect(r8d1175Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1175Of(bad)).toBeNull()
      expect(r8d1175Line(bad)).toBe('')
      expect(r8d1175Level(bad)).toBe(0)
      expect(isR8D1175(bad)).toBe(false)
    }
  })

  it('r8d1175Ids 与表键一致', () => {
    expect(r8d1175Ids()).toEqual(Object.keys(R8D1175))
  })

  it('r8d1175Level / isR8D1175 一致', () => {
    for (const key of Object.keys(R8D1175)) expect(r8d1175Level(key)).toBe(r8d1175Of(key)!.level)
    const hit = Object.keys(R8D1175).find((k) => r8d1175Level(k) >= 5)!
    expect(isR8D1175(hit)).toBe(true)
    expect(isR8D1175('nope')).toBe(false)
  })

  it('r8d1175Line 含文字', () => {
    const key = Object.keys(R8D1175)[0]
    expect(r8d1175Line(key)).toContain(r8d1175Of(key)!.text)
  })
})
