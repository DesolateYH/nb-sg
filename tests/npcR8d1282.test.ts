import { describe, it, expect } from 'vitest'
import { R8D1282, r8d1282Of, r8d1282Line, r8d1282Level, isR8D1282, r8d1282Ids } from '../shared/social/npcR8d1282'

describe('NPC 周到意', () => {
  it('每人都有周到意记录', () => {
    for (const key of Object.keys(R8D1282)) {
      const v = r8d1282Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1282Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1282)[0]
    const v = r8d1282Of(key)!
    v.text = '污染'
    expect(r8d1282Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1282Of(bad)).toBeNull()
      expect(r8d1282Line(bad)).toBe('')
      expect(r8d1282Level(bad)).toBe(0)
      expect(isR8D1282(bad)).toBe(false)
    }
  })

  it('r8d1282Ids 与表键一致', () => {
    expect(r8d1282Ids()).toEqual(Object.keys(R8D1282))
  })

  it('r8d1282Level / isR8D1282 一致', () => {
    for (const key of Object.keys(R8D1282)) expect(r8d1282Level(key)).toBe(r8d1282Of(key)!.level)
    const hit = Object.keys(R8D1282).find((k) => r8d1282Level(k) >= 2)!
    expect(isR8D1282(hit)).toBe(true)
    expect(isR8D1282('nope')).toBe(false)
  })

  it('r8d1282Line 含文字', () => {
    const key = Object.keys(R8D1282)[0]
    expect(r8d1282Line(key)).toContain(r8d1282Of(key)!.text)
  })
})
