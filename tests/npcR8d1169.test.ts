import { describe, it, expect } from 'vitest'
import { R8D1169, r8d1169Of, r8d1169Line, r8d1169Level, isR8D1169, r8d1169Ids } from '../shared/social/npcR8d1169'

describe('NPC 英勇情', () => {
  it('每人都有英勇情记录', () => {
    for (const key of Object.keys(R8D1169)) {
      const v = r8d1169Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1169Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1169)[0]
    const v = r8d1169Of(key)!
    v.text = '污染'
    expect(r8d1169Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1169Of(bad)).toBeNull()
      expect(r8d1169Line(bad)).toBe('')
      expect(r8d1169Level(bad)).toBe(0)
      expect(isR8D1169(bad)).toBe(false)
    }
  })

  it('r8d1169Ids 与表键一致', () => {
    expect(r8d1169Ids()).toEqual(Object.keys(R8D1169))
  })

  it('r8d1169Level / isR8D1169 一致', () => {
    for (const key of Object.keys(R8D1169)) expect(r8d1169Level(key)).toBe(r8d1169Of(key)!.level)
    const hit = Object.keys(R8D1169).find((k) => r8d1169Level(k) >= 4)!
    expect(isR8D1169(hit)).toBe(true)
    expect(isR8D1169('nope')).toBe(false)
  })

  it('r8d1169Line 含文字', () => {
    const key = Object.keys(R8D1169)[0]
    expect(r8d1169Line(key)).toContain(r8d1169Of(key)!.text)
  })
})
