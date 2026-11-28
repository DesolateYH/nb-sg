import { describe, it, expect } from 'vitest'
import { R8D0169, r8d0169Of, r8d0169Line, r8d0169Level, isR8D0169, r8d0169Ids } from '../shared/social/npcR8d0169'

describe('NPC 英勇感', () => {
  it('每人都有英勇感记录', () => {
    for (const key of Object.keys(R8D0169)) {
      const v = r8d0169Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0169Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0169)[0]
    const v = r8d0169Of(key)!
    v.text = '污染'
    expect(r8d0169Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0169Of(bad)).toBeNull()
      expect(r8d0169Line(bad)).toBe('')
      expect(r8d0169Level(bad)).toBe(0)
      expect(isR8D0169(bad)).toBe(false)
    }
  })

  it('r8d0169Ids 与表键一致', () => {
    expect(r8d0169Ids()).toEqual(Object.keys(R8D0169))
  })

  it('r8d0169Level / isR8D0169 一致', () => {
    for (const key of Object.keys(R8D0169)) expect(r8d0169Level(key)).toBe(r8d0169Of(key)!.level)
    const hit = Object.keys(R8D0169).find((k) => r8d0169Level(k) >= 4)!
    expect(isR8D0169(hit)).toBe(true)
    expect(isR8D0169('nope')).toBe(false)
  })

  it('r8d0169Line 含文字', () => {
    const key = Object.keys(R8D0169)[0]
    expect(r8d0169Line(key)).toContain(r8d0169Of(key)!.text)
  })
})
