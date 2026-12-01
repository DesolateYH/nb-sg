import { describe, it, expect } from 'vitest'
import { R8D2490, r8d2490Of, r8d2490Line, r8d2490Level, isR8D2490, r8d2490Ids } from '../shared/social/npcR8d2490'

describe('NPC 守时魄', () => {
  it('每人都有守时魄记录', () => {
    for (const key of Object.keys(R8D2490)) {
      const v = r8d2490Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2490Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2490)[0]
    const v = r8d2490Of(key)!
    v.text = '污染'
    expect(r8d2490Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2490Of(bad)).toBeNull()
      expect(r8d2490Line(bad)).toBe('')
      expect(r8d2490Level(bad)).toBe(0)
      expect(isR8D2490(bad)).toBe(false)
    }
  })

  it('r8d2490Ids 与表键一致', () => {
    expect(r8d2490Ids()).toEqual(Object.keys(R8D2490))
  })

  it('r8d2490Level / isR8D2490 一致', () => {
    for (const key of Object.keys(R8D2490)) expect(r8d2490Level(key)).toBe(r8d2490Of(key)!.level)
    const hit = Object.keys(R8D2490).find((k) => r8d2490Level(k) >= 5)!
    expect(isR8D2490(hit)).toBe(true)
    expect(isR8D2490('nope')).toBe(false)
  })

  it('r8d2490Line 含文字', () => {
    const key = Object.keys(R8D2490)[0]
    expect(r8d2490Line(key)).toContain(r8d2490Of(key)!.text)
  })
})
