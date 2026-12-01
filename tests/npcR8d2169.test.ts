import { describe, it, expect } from 'vitest'
import { R8D2169, r8d2169Of, r8d2169Line, r8d2169Level, isR8D2169, r8d2169Ids } from '../shared/social/npcR8d2169'

describe('NPC 英勇姿', () => {
  it('每人都有英勇姿记录', () => {
    for (const key of Object.keys(R8D2169)) {
      const v = r8d2169Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2169Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2169)[0]
    const v = r8d2169Of(key)!
    v.text = '污染'
    expect(r8d2169Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2169Of(bad)).toBeNull()
      expect(r8d2169Line(bad)).toBe('')
      expect(r8d2169Level(bad)).toBe(0)
      expect(isR8D2169(bad)).toBe(false)
    }
  })

  it('r8d2169Ids 与表键一致', () => {
    expect(r8d2169Ids()).toEqual(Object.keys(R8D2169))
  })

  it('r8d2169Level / isR8D2169 一致', () => {
    for (const key of Object.keys(R8D2169)) expect(r8d2169Level(key)).toBe(r8d2169Of(key)!.level)
    const hit = Object.keys(R8D2169).find((k) => r8d2169Level(k) >= 4)!
    expect(isR8D2169(hit)).toBe(true)
    expect(isR8D2169('nope')).toBe(false)
  })

  it('r8d2169Line 含文字', () => {
    const key = Object.keys(R8D2169)[0]
    expect(r8d2169Line(key)).toContain(r8d2169Of(key)!.text)
  })
})
