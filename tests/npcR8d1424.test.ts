import { describe, it, expect } from 'vitest'
import { R8D1424, r8d1424Of, r8d1424Line, r8d1424Level, isR8D1424, r8d1424Ids } from '../shared/social/npcR8d1424'

describe('NPC 细心思', () => {
  it('每人都有细心思记录', () => {
    for (const key of Object.keys(R8D1424)) {
      const v = r8d1424Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1424Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1424)[0]
    const v = r8d1424Of(key)!
    v.text = '污染'
    expect(r8d1424Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1424Of(bad)).toBeNull()
      expect(r8d1424Line(bad)).toBe('')
      expect(r8d1424Level(bad)).toBe(0)
      expect(isR8D1424(bad)).toBe(false)
    }
  })

  it('r8d1424Ids 与表键一致', () => {
    expect(r8d1424Ids()).toEqual(Object.keys(R8D1424))
  })

  it('r8d1424Level / isR8D1424 一致', () => {
    for (const key of Object.keys(R8D1424)) expect(r8d1424Level(key)).toBe(r8d1424Of(key)!.level)
    const hit = Object.keys(R8D1424).find((k) => r8d1424Level(k) >= 4)!
    expect(isR8D1424(hit)).toBe(true)
    expect(isR8D1424('nope')).toBe(false)
  })

  it('r8d1424Line 含文字', () => {
    const key = Object.keys(R8D1424)[0]
    expect(r8d1424Line(key)).toContain(r8d1424Of(key)!.text)
  })
})
