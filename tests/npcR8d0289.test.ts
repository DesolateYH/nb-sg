import { describe, it, expect } from 'vitest'
import { R8D0289, r8d0289Of, r8d0289Line, r8d0289Level, isR8D0289, r8d0289Ids } from '../shared/social/npcR8d0289'

describe('NPC 守信性', () => {
  it('每人都有守信性记录', () => {
    for (const key of Object.keys(R8D0289)) {
      const v = r8d0289Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0289Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0289)[0]
    const v = r8d0289Of(key)!
    v.text = '污染'
    expect(r8d0289Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0289Of(bad)).toBeNull()
      expect(r8d0289Line(bad)).toBe('')
      expect(r8d0289Level(bad)).toBe(0)
      expect(isR8D0289(bad)).toBe(false)
    }
  })

  it('r8d0289Ids 与表键一致', () => {
    expect(r8d0289Ids()).toEqual(Object.keys(R8D0289))
  })

  it('r8d0289Level / isR8D0289 一致', () => {
    for (const key of Object.keys(R8D0289)) expect(r8d0289Level(key)).toBe(r8d0289Of(key)!.level)
    const hit = Object.keys(R8D0289).find((k) => r8d0289Level(k) >= 4)!
    expect(isR8D0289(hit)).toBe(true)
    expect(isR8D0289('nope')).toBe(false)
  })

  it('r8d0289Line 含文字', () => {
    const key = Object.keys(R8D0289)[0]
    expect(r8d0289Line(key)).toContain(r8d0289Of(key)!.text)
  })
})
