import { describe, it, expect } from 'vitest'
import { R8D0564, r8d0564Of, r8d0564Line, r8d0564Level, isR8D0564, r8d0564Ids } from '../shared/social/npcR8d0564'

describe('NPC 滑稽神', () => {
  it('每人都有滑稽神记录', () => {
    for (const key of Object.keys(R8D0564)) {
      const v = r8d0564Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0564Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0564)[0]
    const v = r8d0564Of(key)!
    v.text = '污染'
    expect(r8d0564Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0564Of(bad)).toBeNull()
      expect(r8d0564Line(bad)).toBe('')
      expect(r8d0564Level(bad)).toBe(0)
      expect(isR8D0564(bad)).toBe(false)
    }
  })

  it('r8d0564Ids 与表键一致', () => {
    expect(r8d0564Ids()).toEqual(Object.keys(R8D0564))
  })

  it('r8d0564Level / isR8D0564 一致', () => {
    for (const key of Object.keys(R8D0564)) expect(r8d0564Level(key)).toBe(r8d0564Of(key)!.level)
    const hit = Object.keys(R8D0564).find((k) => r8d0564Level(k) >= 4)!
    expect(isR8D0564(hit)).toBe(true)
    expect(isR8D0564('nope')).toBe(false)
  })

  it('r8d0564Line 含文字', () => {
    const key = Object.keys(R8D0564)[0]
    expect(r8d0564Line(key)).toContain(r8d0564Of(key)!.text)
  })
})
