import { describe, it, expect } from 'vitest'
import { R8D0038, r8d0038Of, r8d0038Line, r8d0038Level, isR8D0038, r8d0038Ids } from '../shared/social/npcR8d0038'

describe('NPC 和善度', () => {
  it('每人都有和善度记录', () => {
    for (const key of Object.keys(R8D0038)) {
      const v = r8d0038Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0038Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0038)[0]
    const v = r8d0038Of(key)!
    v.text = '污染'
    expect(r8d0038Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0038Of(bad)).toBeNull()
      expect(r8d0038Line(bad)).toBe('')
      expect(r8d0038Level(bad)).toBe(0)
      expect(isR8D0038(bad)).toBe(false)
    }
  })

  it('r8d0038Ids 与表键一致', () => {
    expect(r8d0038Ids()).toEqual(Object.keys(R8D0038))
  })

  it('r8d0038Level / isR8D0038 一致', () => {
    for (const key of Object.keys(R8D0038)) expect(r8d0038Level(key)).toBe(r8d0038Of(key)!.level)
    const hit = Object.keys(R8D0038).find((k) => r8d0038Level(k) >= 3)!
    expect(isR8D0038(hit)).toBe(true)
    expect(isR8D0038('nope')).toBe(false)
  })

  it('r8d0038Line 含文字', () => {
    const key = Object.keys(R8D0038)[0]
    expect(r8d0038Line(key)).toContain(r8d0038Of(key)!.text)
  })
})
