import { describe, it, expect } from 'vitest'
import { R8D2424, r8d2424Of, r8d2424Line, r8d2424Level, isR8D2424, r8d2424Ids } from '../shared/social/npcR8d2424'

describe('NPC 细心魄', () => {
  it('每人都有细心魄记录', () => {
    for (const key of Object.keys(R8D2424)) {
      const v = r8d2424Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2424Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2424)[0]
    const v = r8d2424Of(key)!
    v.text = '污染'
    expect(r8d2424Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2424Of(bad)).toBeNull()
      expect(r8d2424Line(bad)).toBe('')
      expect(r8d2424Level(bad)).toBe(0)
      expect(isR8D2424(bad)).toBe(false)
    }
  })

  it('r8d2424Ids 与表键一致', () => {
    expect(r8d2424Ids()).toEqual(Object.keys(R8D2424))
  })

  it('r8d2424Level / isR8D2424 一致', () => {
    for (const key of Object.keys(R8D2424)) expect(r8d2424Level(key)).toBe(r8d2424Of(key)!.level)
    const hit = Object.keys(R8D2424).find((k) => r8d2424Level(k) >= 4)!
    expect(isR8D2424(hit)).toBe(true)
    expect(isR8D2424('nope')).toBe(false)
  })

  it('r8d2424Line 含文字', () => {
    const key = Object.keys(R8D2424)[0]
    expect(r8d2424Line(key)).toContain(r8d2424Of(key)!.text)
  })
})
