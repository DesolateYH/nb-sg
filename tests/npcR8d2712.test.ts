import { describe, it, expect } from 'vitest'
import { R8D2712, r8d2712Of, r8d2712Line, r8d2712Level, isR8D2712, r8d2712Ids } from '../shared/social/npcR8d2712'

describe('NPC 镇定朗', () => {
  it('每人都有镇定朗记录', () => {
    for (const key of Object.keys(R8D2712)) {
      const v = r8d2712Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2712Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2712)[0]
    const v = r8d2712Of(key)!
    v.text = '污染'
    expect(r8d2712Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2712Of(bad)).toBeNull()
      expect(r8d2712Line(bad)).toBe('')
      expect(r8d2712Level(bad)).toBe(0)
      expect(isR8D2712(bad)).toBe(false)
    }
  })

  it('r8d2712Ids 与表键一致', () => {
    expect(r8d2712Ids()).toEqual(Object.keys(R8D2712))
  })

  it('r8d2712Level / isR8D2712 一致', () => {
    for (const key of Object.keys(R8D2712)) expect(r8d2712Level(key)).toBe(r8d2712Of(key)!.level)
    const hit = Object.keys(R8D2712).find((k) => r8d2712Level(k) >= 2)!
    expect(isR8D2712(hit)).toBe(true)
    expect(isR8D2712('nope')).toBe(false)
  })

  it('r8d2712Line 含文字', () => {
    const key = Object.keys(R8D2712)[0]
    expect(r8d2712Line(key)).toContain(r8d2712Of(key)!.text)
  })
})
