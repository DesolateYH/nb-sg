import { describe, it, expect } from 'vitest'
import { R8D2486, r8d2486Of, r8d2486Line, r8d2486Level, isR8D2486, r8d2486Ids } from '../shared/social/npcR8d2486'

describe('NPC 节约魄', () => {
  it('每人都有节约魄记录', () => {
    for (const key of Object.keys(R8D2486)) {
      const v = r8d2486Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2486Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2486)[0]
    const v = r8d2486Of(key)!
    v.text = '污染'
    expect(r8d2486Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2486Of(bad)).toBeNull()
      expect(r8d2486Line(bad)).toBe('')
      expect(r8d2486Level(bad)).toBe(0)
      expect(isR8D2486(bad)).toBe(false)
    }
  })

  it('r8d2486Ids 与表键一致', () => {
    expect(r8d2486Ids()).toEqual(Object.keys(R8D2486))
  })

  it('r8d2486Level / isR8D2486 一致', () => {
    for (const key of Object.keys(R8D2486)) expect(r8d2486Level(key)).toBe(r8d2486Of(key)!.level)
    const hit = Object.keys(R8D2486).find((k) => r8d2486Level(k) >= 1)!
    expect(isR8D2486(hit)).toBe(true)
    expect(isR8D2486('nope')).toBe(false)
  })

  it('r8d2486Line 含文字', () => {
    const key = Object.keys(R8D2486)[0]
    expect(r8d2486Line(key)).toContain(r8d2486Of(key)!.text)
  })
})
