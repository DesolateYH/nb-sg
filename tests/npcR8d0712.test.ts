import { describe, it, expect } from 'vitest'
import { R8D0712, r8d0712Of, r8d0712Line, r8d0712Level, isR8D0712, r8d0712Ids } from '../shared/social/npcR8d0712'

describe('NPC 镇定骨', () => {
  it('每人都有镇定骨记录', () => {
    for (const key of Object.keys(R8D0712)) {
      const v = r8d0712Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0712Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0712)[0]
    const v = r8d0712Of(key)!
    v.text = '污染'
    expect(r8d0712Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0712Of(bad)).toBeNull()
      expect(r8d0712Line(bad)).toBe('')
      expect(r8d0712Level(bad)).toBe(0)
      expect(isR8D0712(bad)).toBe(false)
    }
  })

  it('r8d0712Ids 与表键一致', () => {
    expect(r8d0712Ids()).toEqual(Object.keys(R8D0712))
  })

  it('r8d0712Level / isR8D0712 一致', () => {
    for (const key of Object.keys(R8D0712)) expect(r8d0712Level(key)).toBe(r8d0712Of(key)!.level)
    const hit = Object.keys(R8D0712).find((k) => r8d0712Level(k) >= 2)!
    expect(isR8D0712(hit)).toBe(true)
    expect(isR8D0712('nope')).toBe(false)
  })

  it('r8d0712Line 含文字', () => {
    const key = Object.keys(R8D0712)[0]
    expect(r8d0712Line(key)).toContain(r8d0712Of(key)!.text)
  })
})
