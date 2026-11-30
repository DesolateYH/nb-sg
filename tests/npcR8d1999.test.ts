import { describe, it, expect } from 'vitest'
import { R8D1999, r8d1999Of, r8d1999Line, r8d1999Level, isR8D1999, r8d1999Ids } from '../shared/social/npcR8d1999'

describe('NPC 机智怀', () => {
  it('每人都有机智怀记录', () => {
    for (const key of Object.keys(R8D1999)) {
      const v = r8d1999Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1999Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1999)[0]
    const v = r8d1999Of(key)!
    v.text = '污染'
    expect(r8d1999Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1999Of(bad)).toBeNull()
      expect(r8d1999Line(bad)).toBe('')
      expect(r8d1999Level(bad)).toBe(0)
      expect(isR8D1999(bad)).toBe(false)
    }
  })

  it('r8d1999Ids 与表键一致', () => {
    expect(r8d1999Ids()).toEqual(Object.keys(R8D1999))
  })

  it('r8d1999Level / isR8D1999 一致', () => {
    for (const key of Object.keys(R8D1999)) expect(r8d1999Level(key)).toBe(r8d1999Of(key)!.level)
    const hit = Object.keys(R8D1999).find((k) => r8d1999Level(k) >= 4)!
    expect(isR8D1999(hit)).toBe(true)
    expect(isR8D1999('nope')).toBe(false)
  })

  it('r8d1999Line 含文字', () => {
    const key = Object.keys(R8D1999)[0]
    expect(r8d1999Line(key)).toContain(r8d1999Of(key)!.text)
  })
})
