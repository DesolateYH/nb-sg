import { describe, it, expect } from 'vitest'
import { R8D1452, r8d1452Of, r8d1452Line, r8d1452Level, isR8D1452, r8d1452Ids } from '../shared/social/npcR8d1452'

describe('NPC 耿直思', () => {
  it('每人都有耿直思记录', () => {
    for (const key of Object.keys(R8D1452)) {
      const v = r8d1452Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1452Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1452)[0]
    const v = r8d1452Of(key)!
    v.text = '污染'
    expect(r8d1452Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1452Of(bad)).toBeNull()
      expect(r8d1452Line(bad)).toBe('')
      expect(r8d1452Level(bad)).toBe(0)
      expect(isR8D1452(bad)).toBe(false)
    }
  })

  it('r8d1452Ids 与表键一致', () => {
    expect(r8d1452Ids()).toEqual(Object.keys(R8D1452))
  })

  it('r8d1452Level / isR8D1452 一致', () => {
    for (const key of Object.keys(R8D1452)) expect(r8d1452Level(key)).toBe(r8d1452Of(key)!.level)
    const hit = Object.keys(R8D1452).find((k) => r8d1452Level(k) >= 2)!
    expect(isR8D1452(hit)).toBe(true)
    expect(isR8D1452('nope')).toBe(false)
  })

  it('r8d1452Line 含文字', () => {
    const key = Object.keys(R8D1452)[0]
    expect(r8d1452Line(key)).toContain(r8d1452Of(key)!.text)
  })
})
