import { describe, it, expect } from 'vitest'
import { R8D2452, r8d2452Of, r8d2452Line, r8d2452Level, isR8D2452, r8d2452Ids } from '../shared/social/npcR8d2452'

describe('NPC 耿直魄', () => {
  it('每人都有耿直魄记录', () => {
    for (const key of Object.keys(R8D2452)) {
      const v = r8d2452Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2452Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2452)[0]
    const v = r8d2452Of(key)!
    v.text = '污染'
    expect(r8d2452Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2452Of(bad)).toBeNull()
      expect(r8d2452Line(bad)).toBe('')
      expect(r8d2452Level(bad)).toBe(0)
      expect(isR8D2452(bad)).toBe(false)
    }
  })

  it('r8d2452Ids 与表键一致', () => {
    expect(r8d2452Ids()).toEqual(Object.keys(R8D2452))
  })

  it('r8d2452Level / isR8D2452 一致', () => {
    for (const key of Object.keys(R8D2452)) expect(r8d2452Level(key)).toBe(r8d2452Of(key)!.level)
    const hit = Object.keys(R8D2452).find((k) => r8d2452Level(k) >= 2)!
    expect(isR8D2452(hit)).toBe(true)
    expect(isR8D2452('nope')).toBe(false)
  })

  it('r8d2452Line 含文字', () => {
    const key = Object.keys(R8D2452)[0]
    expect(r8d2452Line(key)).toContain(r8d2452Of(key)!.text)
  })
})
