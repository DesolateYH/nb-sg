import { describe, it, expect } from 'vitest'
import { R8D1623, r8d1623Of, r8d1623Line, r8d1623Level, isR8D1623, r8d1623Ids } from '../shared/social/npcR8d1623'

describe('NPC 细致识', () => {
  it('每人都有细致识记录', () => {
    for (const key of Object.keys(R8D1623)) {
      const v = r8d1623Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1623Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1623)[0]
    const v = r8d1623Of(key)!
    v.text = '污染'
    expect(r8d1623Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1623Of(bad)).toBeNull()
      expect(r8d1623Line(bad)).toBe('')
      expect(r8d1623Level(bad)).toBe(0)
      expect(isR8D1623(bad)).toBe(false)
    }
  })

  it('r8d1623Ids 与表键一致', () => {
    expect(r8d1623Ids()).toEqual(Object.keys(R8D1623))
  })

  it('r8d1623Level / isR8D1623 一致', () => {
    for (const key of Object.keys(R8D1623)) expect(r8d1623Level(key)).toBe(r8d1623Of(key)!.level)
    const hit = Object.keys(R8D1623).find((k) => r8d1623Level(k) >= 3)!
    expect(isR8D1623(hit)).toBe(true)
    expect(isR8D1623('nope')).toBe(false)
  })

  it('r8d1623Line 含文字', () => {
    const key = Object.keys(R8D1623)[0]
    expect(r8d1623Line(key)).toContain(r8d1623Of(key)!.text)
  })
})
