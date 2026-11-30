import { describe, it, expect } from 'vitest'
import { R8D1712, r8d1712Of, r8d1712Line, r8d1712Level, isR8D1712, r8d1712Ids } from '../shared/social/npcR8d1712'

describe('NPC 镇定品', () => {
  it('每人都有镇定品记录', () => {
    for (const key of Object.keys(R8D1712)) {
      const v = r8d1712Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1712Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1712)[0]
    const v = r8d1712Of(key)!
    v.text = '污染'
    expect(r8d1712Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1712Of(bad)).toBeNull()
      expect(r8d1712Line(bad)).toBe('')
      expect(r8d1712Level(bad)).toBe(0)
      expect(isR8D1712(bad)).toBe(false)
    }
  })

  it('r8d1712Ids 与表键一致', () => {
    expect(r8d1712Ids()).toEqual(Object.keys(R8D1712))
  })

  it('r8d1712Level / isR8D1712 一致', () => {
    for (const key of Object.keys(R8D1712)) expect(r8d1712Level(key)).toBe(r8d1712Of(key)!.level)
    const hit = Object.keys(R8D1712).find((k) => r8d1712Level(k) >= 2)!
    expect(isR8D1712(hit)).toBe(true)
    expect(isR8D1712('nope')).toBe(false)
  })

  it('r8d1712Line 含文字', () => {
    const key = Object.keys(R8D1712)[0]
    expect(r8d1712Line(key)).toContain(r8d1712Of(key)!.text)
  })
})
