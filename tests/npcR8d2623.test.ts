import { describe, it, expect } from 'vitest'
import { R8D2623, r8d2623Of, r8d2623Line, r8d2623Level, isR8D2623, r8d2623Ids } from '../shared/social/npcR8d2623'

describe('NPC 细致韧', () => {
  it('每人都有细致韧记录', () => {
    for (const key of Object.keys(R8D2623)) {
      const v = r8d2623Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2623Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2623)[0]
    const v = r8d2623Of(key)!
    v.text = '污染'
    expect(r8d2623Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2623Of(bad)).toBeNull()
      expect(r8d2623Line(bad)).toBe('')
      expect(r8d2623Level(bad)).toBe(0)
      expect(isR8D2623(bad)).toBe(false)
    }
  })

  it('r8d2623Ids 与表键一致', () => {
    expect(r8d2623Ids()).toEqual(Object.keys(R8D2623))
  })

  it('r8d2623Level / isR8D2623 一致', () => {
    for (const key of Object.keys(R8D2623)) expect(r8d2623Level(key)).toBe(r8d2623Of(key)!.level)
    const hit = Object.keys(R8D2623).find((k) => r8d2623Level(k) >= 3)!
    expect(isR8D2623(hit)).toBe(true)
    expect(isR8D2623('nope')).toBe(false)
  })

  it('r8d2623Line 含文字', () => {
    const key = Object.keys(R8D2623)[0]
    expect(r8d2623Line(key)).toContain(r8d2623Of(key)!.text)
  })
})
