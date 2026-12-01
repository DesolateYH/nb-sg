import { describe, it, expect } from 'vitest'
import { R8D2282, r8d2282Of, r8d2282Line, r8d2282Level, isR8D2282, r8d2282Ids } from '../shared/social/npcR8d2282'

describe('NPC 周到态', () => {
  it('每人都有周到态记录', () => {
    for (const key of Object.keys(R8D2282)) {
      const v = r8d2282Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2282Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2282)[0]
    const v = r8d2282Of(key)!
    v.text = '污染'
    expect(r8d2282Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2282Of(bad)).toBeNull()
      expect(r8d2282Line(bad)).toBe('')
      expect(r8d2282Level(bad)).toBe(0)
      expect(isR8D2282(bad)).toBe(false)
    }
  })

  it('r8d2282Ids 与表键一致', () => {
    expect(r8d2282Ids()).toEqual(Object.keys(R8D2282))
  })

  it('r8d2282Level / isR8D2282 一致', () => {
    for (const key of Object.keys(R8D2282)) expect(r8d2282Level(key)).toBe(r8d2282Of(key)!.level)
    const hit = Object.keys(R8D2282).find((k) => r8d2282Level(k) >= 2)!
    expect(isR8D2282(hit)).toBe(true)
    expect(isR8D2282('nope')).toBe(false)
  })

  it('r8d2282Line 含文字', () => {
    const key = Object.keys(R8D2282)[0]
    expect(r8d2282Line(key)).toContain(r8d2282Of(key)!.text)
  })
})
