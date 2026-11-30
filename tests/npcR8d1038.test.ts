import { describe, it, expect } from 'vitest'
import { R8D1038, r8d1038Of, r8d1038Line, r8d1038Level, isR8D1038, r8d1038Ids } from '../shared/social/npcR8d1038'

describe('NPC 和善志', () => {
  it('每人都有和善志记录', () => {
    for (const key of Object.keys(R8D1038)) {
      const v = r8d1038Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1038Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1038)[0]
    const v = r8d1038Of(key)!
    v.text = '污染'
    expect(r8d1038Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1038Of(bad)).toBeNull()
      expect(r8d1038Line(bad)).toBe('')
      expect(r8d1038Level(bad)).toBe(0)
      expect(isR8D1038(bad)).toBe(false)
    }
  })

  it('r8d1038Ids 与表键一致', () => {
    expect(r8d1038Ids()).toEqual(Object.keys(R8D1038))
  })

  it('r8d1038Level / isR8D1038 一致', () => {
    for (const key of Object.keys(R8D1038)) expect(r8d1038Level(key)).toBe(r8d1038Of(key)!.level)
    const hit = Object.keys(R8D1038).find((k) => r8d1038Level(k) >= 3)!
    expect(isR8D1038(hit)).toBe(true)
    expect(isR8D1038('nope')).toBe(false)
  })

  it('r8d1038Line 含文字', () => {
    const key = Object.keys(R8D1038)[0]
    expect(r8d1038Line(key)).toContain(r8d1038Of(key)!.text)
  })
})
