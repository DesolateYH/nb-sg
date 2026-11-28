import { describe, it, expect } from 'vitest'
import { R8D0291, r8d0291Of, r8d0291Line, r8d0291Level, isR8D0291, r8d0291Ids } from '../shared/social/npcR8d0291'

describe('NPC 负责性', () => {
  it('每人都有负责性记录', () => {
    for (const key of Object.keys(R8D0291)) {
      const v = r8d0291Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0291Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0291)[0]
    const v = r8d0291Of(key)!
    v.text = '污染'
    expect(r8d0291Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0291Of(bad)).toBeNull()
      expect(r8d0291Line(bad)).toBe('')
      expect(r8d0291Level(bad)).toBe(0)
      expect(isR8D0291(bad)).toBe(false)
    }
  })

  it('r8d0291Ids 与表键一致', () => {
    expect(r8d0291Ids()).toEqual(Object.keys(R8D0291))
  })

  it('r8d0291Level / isR8D0291 一致', () => {
    for (const key of Object.keys(R8D0291)) expect(r8d0291Level(key)).toBe(r8d0291Of(key)!.level)
    const hit = Object.keys(R8D0291).find((k) => r8d0291Level(k) >= 1)!
    expect(isR8D0291(hit)).toBe(true)
    expect(isR8D0291('nope')).toBe(false)
  })

  it('r8d0291Line 含文字', () => {
    const key = Object.keys(R8D0291)[0]
    expect(r8d0291Line(key)).toContain(r8d0291Of(key)!.text)
  })
})
