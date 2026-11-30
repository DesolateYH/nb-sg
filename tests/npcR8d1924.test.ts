import { describe, it, expect } from 'vitest'
import { R8D1924, r8d1924Of, r8d1924Line, r8d1924Level, isR8D1924, r8d1924Ids } from '../shared/social/npcR8d1924'

describe('NPC 细心怀', () => {
  it('每人都有细心怀记录', () => {
    for (const key of Object.keys(R8D1924)) {
      const v = r8d1924Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1924Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1924)[0]
    const v = r8d1924Of(key)!
    v.text = '污染'
    expect(r8d1924Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1924Of(bad)).toBeNull()
      expect(r8d1924Line(bad)).toBe('')
      expect(r8d1924Level(bad)).toBe(0)
      expect(isR8D1924(bad)).toBe(false)
    }
  })

  it('r8d1924Ids 与表键一致', () => {
    expect(r8d1924Ids()).toEqual(Object.keys(R8D1924))
  })

  it('r8d1924Level / isR8D1924 一致', () => {
    for (const key of Object.keys(R8D1924)) expect(r8d1924Level(key)).toBe(r8d1924Of(key)!.level)
    const hit = Object.keys(R8D1924).find((k) => r8d1924Level(k) >= 4)!
    expect(isR8D1924(hit)).toBe(true)
    expect(isR8D1924('nope')).toBe(false)
  })

  it('r8d1924Line 含文字', () => {
    const key = Object.keys(R8D1924)[0]
    expect(r8d1924Line(key)).toContain(r8d1924Of(key)!.text)
  })
})
