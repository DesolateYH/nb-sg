import { describe, it, expect } from 'vitest'
import { R8D0553, r8d0553Of, r8d0553Line, r8d0553Level, isR8D0553, r8d0553Ids } from '../shared/social/npcR8d0553'

describe('NPC 刚直神', () => {
  it('每人都有刚直神记录', () => {
    for (const key of Object.keys(R8D0553)) {
      const v = r8d0553Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0553Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0553)[0]
    const v = r8d0553Of(key)!
    v.text = '污染'
    expect(r8d0553Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0553Of(bad)).toBeNull()
      expect(r8d0553Line(bad)).toBe('')
      expect(r8d0553Level(bad)).toBe(0)
      expect(isR8D0553(bad)).toBe(false)
    }
  })

  it('r8d0553Ids 与表键一致', () => {
    expect(r8d0553Ids()).toEqual(Object.keys(R8D0553))
  })

  it('r8d0553Level / isR8D0553 一致', () => {
    for (const key of Object.keys(R8D0553)) expect(r8d0553Level(key)).toBe(r8d0553Of(key)!.level)
    const hit = Object.keys(R8D0553).find((k) => r8d0553Level(k) >= 3)!
    expect(isR8D0553(hit)).toBe(true)
    expect(isR8D0553('nope')).toBe(false)
  })

  it('r8d0553Line 含文字', () => {
    const key = Object.keys(R8D0553)[0]
    expect(r8d0553Line(key)).toContain(r8d0553Of(key)!.text)
  })
})
