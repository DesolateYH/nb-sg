import { describe, it, expect } from 'vitest'
import { R8D0136, r8d0136Of, r8d0136Line, r8d0136Level, isR8D0136, r8d0136Ids } from '../shared/social/npcR8d0136'

describe('NPC 大度感', () => {
  it('每人都有大度感记录', () => {
    for (const key of Object.keys(R8D0136)) {
      const v = r8d0136Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0136Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0136)[0]
    const v = r8d0136Of(key)!
    v.text = '污染'
    expect(r8d0136Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0136Of(bad)).toBeNull()
      expect(r8d0136Line(bad)).toBe('')
      expect(r8d0136Level(bad)).toBe(0)
      expect(isR8D0136(bad)).toBe(false)
    }
  })

  it('r8d0136Ids 与表键一致', () => {
    expect(r8d0136Ids()).toEqual(Object.keys(R8D0136))
  })

  it('r8d0136Level / isR8D0136 一致', () => {
    for (const key of Object.keys(R8D0136)) expect(r8d0136Level(key)).toBe(r8d0136Of(key)!.level)
    const hit = Object.keys(R8D0136).find((k) => r8d0136Level(k) >= 1)!
    expect(isR8D0136(hit)).toBe(true)
    expect(isR8D0136('nope')).toBe(false)
  })

  it('r8d0136Line 含文字', () => {
    const key = Object.keys(R8D0136)[0]
    expect(r8d0136Line(key)).toContain(r8d0136Of(key)!.text)
  })
})
