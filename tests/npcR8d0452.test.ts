import { describe, it, expect } from 'vitest'
import { R8D0452, r8d0452Of, r8d0452Line, r8d0452Level, isR8D0452, r8d0452Ids } from '../shared/social/npcR8d0452'

describe('NPC 耿直气', () => {
  it('每人都有耿直气记录', () => {
    for (const key of Object.keys(R8D0452)) {
      const v = r8d0452Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0452Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0452)[0]
    const v = r8d0452Of(key)!
    v.text = '污染'
    expect(r8d0452Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0452Of(bad)).toBeNull()
      expect(r8d0452Line(bad)).toBe('')
      expect(r8d0452Level(bad)).toBe(0)
      expect(isR8D0452(bad)).toBe(false)
    }
  })

  it('r8d0452Ids 与表键一致', () => {
    expect(r8d0452Ids()).toEqual(Object.keys(R8D0452))
  })

  it('r8d0452Level / isR8D0452 一致', () => {
    for (const key of Object.keys(R8D0452)) expect(r8d0452Level(key)).toBe(r8d0452Of(key)!.level)
    const hit = Object.keys(R8D0452).find((k) => r8d0452Level(k) >= 2)!
    expect(isR8D0452(hit)).toBe(true)
    expect(isR8D0452('nope')).toBe(false)
  })

  it('r8d0452Line 含文字', () => {
    const key = Object.keys(R8D0452)[0]
    expect(r8d0452Line(key)).toContain(r8d0452Of(key)!.text)
  })
})
