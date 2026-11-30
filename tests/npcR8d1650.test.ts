import { describe, it, expect } from 'vitest'
import { R8D1650, r8d1650Of, r8d1650Line, r8d1650Level, isR8D1650, r8d1650Ids } from '../shared/social/npcR8d1650'

describe('NPC 世故识', () => {
  it('每人都有世故识记录', () => {
    for (const key of Object.keys(R8D1650)) {
      const v = r8d1650Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1650Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1650)[0]
    const v = r8d1650Of(key)!
    v.text = '污染'
    expect(r8d1650Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1650Of(bad)).toBeNull()
      expect(r8d1650Line(bad)).toBe('')
      expect(r8d1650Level(bad)).toBe(0)
      expect(isR8D1650(bad)).toBe(false)
    }
  })

  it('r8d1650Ids 与表键一致', () => {
    expect(r8d1650Ids()).toEqual(Object.keys(R8D1650))
  })

  it('r8d1650Level / isR8D1650 一致', () => {
    for (const key of Object.keys(R8D1650)) expect(r8d1650Level(key)).toBe(r8d1650Of(key)!.level)
    const hit = Object.keys(R8D1650).find((k) => r8d1650Level(k) >= 5)!
    expect(isR8D1650(hit)).toBe(true)
    expect(isR8D1650('nope')).toBe(false)
  })

  it('r8d1650Line 含文字', () => {
    const key = Object.keys(R8D1650)[0]
    expect(r8d1650Line(key)).toContain(r8d1650Of(key)!.text)
  })
})
