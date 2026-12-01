import { describe, it, expect } from 'vitest'
import { R8D2381, r8d2381Of, r8d2381Line, r8d2381Level, isR8D2381, r8d2381Ids } from '../shared/social/npcR8d2381'

describe('NPC 体贴魂', () => {
  it('每人都有体贴魂记录', () => {
    for (const key of Object.keys(R8D2381)) {
      const v = r8d2381Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2381Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2381)[0]
    const v = r8d2381Of(key)!
    v.text = '污染'
    expect(r8d2381Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2381Of(bad)).toBeNull()
      expect(r8d2381Line(bad)).toBe('')
      expect(r8d2381Level(bad)).toBe(0)
      expect(isR8D2381(bad)).toBe(false)
    }
  })

  it('r8d2381Ids 与表键一致', () => {
    expect(r8d2381Ids()).toEqual(Object.keys(R8D2381))
  })

  it('r8d2381Level / isR8D2381 一致', () => {
    for (const key of Object.keys(R8D2381)) expect(r8d2381Level(key)).toBe(r8d2381Of(key)!.level)
    const hit = Object.keys(R8D2381).find((k) => r8d2381Level(k) >= 1)!
    expect(isR8D2381(hit)).toBe(true)
    expect(isR8D2381('nope')).toBe(false)
  })

  it('r8d2381Line 含文字', () => {
    const key = Object.keys(R8D2381)[0]
    expect(r8d2381Line(key)).toContain(r8d2381Of(key)!.text)
  })
})
