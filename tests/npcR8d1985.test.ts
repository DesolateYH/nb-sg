import { describe, it, expect } from 'vitest'
import { R8D1985, r8d1985Of, r8d1985Line, r8d1985Level, isR8D1985, r8d1985Ids } from '../shared/social/npcR8d1985'

describe('NPC 节俭怀', () => {
  it('每人都有节俭怀记录', () => {
    for (const key of Object.keys(R8D1985)) {
      const v = r8d1985Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1985Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1985)[0]
    const v = r8d1985Of(key)!
    v.text = '污染'
    expect(r8d1985Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1985Of(bad)).toBeNull()
      expect(r8d1985Line(bad)).toBe('')
      expect(r8d1985Level(bad)).toBe(0)
      expect(isR8D1985(bad)).toBe(false)
    }
  })

  it('r8d1985Ids 与表键一致', () => {
    expect(r8d1985Ids()).toEqual(Object.keys(R8D1985))
  })

  it('r8d1985Level / isR8D1985 一致', () => {
    for (const key of Object.keys(R8D1985)) expect(r8d1985Level(key)).toBe(r8d1985Of(key)!.level)
    const hit = Object.keys(R8D1985).find((k) => r8d1985Level(k) >= 5)!
    expect(isR8D1985(hit)).toBe(true)
    expect(isR8D1985('nope')).toBe(false)
  })

  it('r8d1985Line 含文字', () => {
    const key = Object.keys(R8D1985)[0]
    expect(r8d1985Line(key)).toContain(r8d1985Of(key)!.text)
  })
})
