import { describe, it, expect } from 'vitest'
import { R8D1238, r8d1238Of, r8d1238Line, r8d1238Level, isR8D1238, r8d1238Ids } from '../shared/social/npcR8d1238'

describe('NPC 和善意', () => {
  it('每人都有和善意记录', () => {
    for (const key of Object.keys(R8D1238)) {
      const v = r8d1238Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1238Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1238)[0]
    const v = r8d1238Of(key)!
    v.text = '污染'
    expect(r8d1238Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1238Of(bad)).toBeNull()
      expect(r8d1238Line(bad)).toBe('')
      expect(r8d1238Level(bad)).toBe(0)
      expect(isR8D1238(bad)).toBe(false)
    }
  })

  it('r8d1238Ids 与表键一致', () => {
    expect(r8d1238Ids()).toEqual(Object.keys(R8D1238))
  })

  it('r8d1238Level / isR8D1238 一致', () => {
    for (const key of Object.keys(R8D1238)) expect(r8d1238Level(key)).toBe(r8d1238Of(key)!.level)
    const hit = Object.keys(R8D1238).find((k) => r8d1238Level(k) >= 3)!
    expect(isR8D1238(hit)).toBe(true)
    expect(isR8D1238('nope')).toBe(false)
  })

  it('r8d1238Line 含文字', () => {
    const key = Object.keys(R8D1238)[0]
    expect(r8d1238Line(key)).toContain(r8d1238Of(key)!.text)
  })
})
