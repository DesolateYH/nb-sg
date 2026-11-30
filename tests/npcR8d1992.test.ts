import { describe, it, expect } from 'vitest'
import { R8D1992, r8d1992Of, r8d1992Line, r8d1992Level, isR8D1992, r8d1992Ids } from '../shared/social/npcR8d1992'

describe('NPC 担当怀', () => {
  it('每人都有担当怀记录', () => {
    for (const key of Object.keys(R8D1992)) {
      const v = r8d1992Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1992Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1992)[0]
    const v = r8d1992Of(key)!
    v.text = '污染'
    expect(r8d1992Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1992Of(bad)).toBeNull()
      expect(r8d1992Line(bad)).toBe('')
      expect(r8d1992Level(bad)).toBe(0)
      expect(isR8D1992(bad)).toBe(false)
    }
  })

  it('r8d1992Ids 与表键一致', () => {
    expect(r8d1992Ids()).toEqual(Object.keys(R8D1992))
  })

  it('r8d1992Level / isR8D1992 一致', () => {
    for (const key of Object.keys(R8D1992)) expect(r8d1992Level(key)).toBe(r8d1992Of(key)!.level)
    const hit = Object.keys(R8D1992).find((k) => r8d1992Level(k) >= 2)!
    expect(isR8D1992(hit)).toBe(true)
    expect(isR8D1992('nope')).toBe(false)
  })

  it('r8d1992Line 含文字', () => {
    const key = Object.keys(R8D1992)[0]
    expect(r8d1992Line(key)).toContain(r8d1992Of(key)!.text)
  })
})
