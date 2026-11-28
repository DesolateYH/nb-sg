import { describe, it, expect } from 'vitest'
import { R8D0486, r8d0486Of, r8d0486Line, r8d0486Level, isR8D0486, r8d0486Ids } from '../shared/social/npcR8d0486'

describe('NPC 节约气', () => {
  it('每人都有节约气记录', () => {
    for (const key of Object.keys(R8D0486)) {
      const v = r8d0486Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0486Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0486)[0]
    const v = r8d0486Of(key)!
    v.text = '污染'
    expect(r8d0486Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0486Of(bad)).toBeNull()
      expect(r8d0486Line(bad)).toBe('')
      expect(r8d0486Level(bad)).toBe(0)
      expect(isR8D0486(bad)).toBe(false)
    }
  })

  it('r8d0486Ids 与表键一致', () => {
    expect(r8d0486Ids()).toEqual(Object.keys(R8D0486))
  })

  it('r8d0486Level / isR8D0486 一致', () => {
    for (const key of Object.keys(R8D0486)) expect(r8d0486Level(key)).toBe(r8d0486Of(key)!.level)
    const hit = Object.keys(R8D0486).find((k) => r8d0486Level(k) >= 1)!
    expect(isR8D0486(hit)).toBe(true)
    expect(isR8D0486('nope')).toBe(false)
  })

  it('r8d0486Line 含文字', () => {
    const key = Object.keys(R8D0486)[0]
    expect(r8d0486Line(key)).toContain(r8d0486Of(key)!.text)
  })
})
