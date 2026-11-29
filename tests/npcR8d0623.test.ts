import { describe, it, expect } from 'vitest'
import { R8D0623, r8d0623Of, r8d0623Line, r8d0623Level, isR8D0623, r8d0623Ids } from '../shared/social/npcR8d0623'

describe('NPC 细致韵', () => {
  it('每人都有细致韵记录', () => {
    for (const key of Object.keys(R8D0623)) {
      const v = r8d0623Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0623Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0623)[0]
    const v = r8d0623Of(key)!
    v.text = '污染'
    expect(r8d0623Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0623Of(bad)).toBeNull()
      expect(r8d0623Line(bad)).toBe('')
      expect(r8d0623Level(bad)).toBe(0)
      expect(isR8D0623(bad)).toBe(false)
    }
  })

  it('r8d0623Ids 与表键一致', () => {
    expect(r8d0623Ids()).toEqual(Object.keys(R8D0623))
  })

  it('r8d0623Level / isR8D0623 一致', () => {
    for (const key of Object.keys(R8D0623)) expect(r8d0623Level(key)).toBe(r8d0623Of(key)!.level)
    const hit = Object.keys(R8D0623).find((k) => r8d0623Level(k) >= 3)!
    expect(isR8D0623(hit)).toBe(true)
    expect(isR8D0623('nope')).toBe(false)
  })

  it('r8d0623Line 含文字', () => {
    const key = Object.keys(R8D0623)[0]
    expect(r8d0623Line(key)).toContain(r8d0623Of(key)!.text)
  })
})
