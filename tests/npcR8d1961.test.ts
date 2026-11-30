import { describe, it, expect } from 'vitest'
import { R8D1961, r8d1961Of, r8d1961Line, r8d1961Level, isR8D1961, r8d1961Ids } from '../shared/social/npcR8d1961'

describe('NPC 幽默怀', () => {
  it('每人都有幽默怀记录', () => {
    for (const key of Object.keys(R8D1961)) {
      const v = r8d1961Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1961Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1961)[0]
    const v = r8d1961Of(key)!
    v.text = '污染'
    expect(r8d1961Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1961Of(bad)).toBeNull()
      expect(r8d1961Line(bad)).toBe('')
      expect(r8d1961Level(bad)).toBe(0)
      expect(isR8D1961(bad)).toBe(false)
    }
  })

  it('r8d1961Ids 与表键一致', () => {
    expect(r8d1961Ids()).toEqual(Object.keys(R8D1961))
  })

  it('r8d1961Level / isR8D1961 一致', () => {
    for (const key of Object.keys(R8D1961)) expect(r8d1961Level(key)).toBe(r8d1961Of(key)!.level)
    const hit = Object.keys(R8D1961).find((k) => r8d1961Level(k) >= 1)!
    expect(isR8D1961(hit)).toBe(true)
    expect(isR8D1961('nope')).toBe(false)
  })

  it('r8d1961Line 含文字', () => {
    const key = Object.keys(R8D1961)[0]
    expect(r8d1961Line(key)).toContain(r8d1961Of(key)!.text)
  })
})
