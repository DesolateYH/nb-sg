import { describe, it, expect } from 'vitest'
import { R8D1486, r8d1486Of, r8d1486Line, r8d1486Level, isR8D1486, r8d1486Ids } from '../shared/social/npcR8d1486'

describe('NPC 节约思', () => {
  it('每人都有节约思记录', () => {
    for (const key of Object.keys(R8D1486)) {
      const v = r8d1486Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1486Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1486)[0]
    const v = r8d1486Of(key)!
    v.text = '污染'
    expect(r8d1486Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1486Of(bad)).toBeNull()
      expect(r8d1486Line(bad)).toBe('')
      expect(r8d1486Level(bad)).toBe(0)
      expect(isR8D1486(bad)).toBe(false)
    }
  })

  it('r8d1486Ids 与表键一致', () => {
    expect(r8d1486Ids()).toEqual(Object.keys(R8D1486))
  })

  it('r8d1486Level / isR8D1486 一致', () => {
    for (const key of Object.keys(R8D1486)) expect(r8d1486Level(key)).toBe(r8d1486Of(key)!.level)
    const hit = Object.keys(R8D1486).find((k) => r8d1486Level(k) >= 1)!
    expect(isR8D1486(hit)).toBe(true)
    expect(isR8D1486('nope')).toBe(false)
  })

  it('r8d1486Line 含文字', () => {
    const key = Object.keys(R8D1486)[0]
    expect(r8d1486Line(key)).toContain(r8d1486Of(key)!.text)
  })
})
