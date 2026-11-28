import { describe, it, expect } from 'vitest'
import { R8D0282, r8d0282Of, r8d0282Line, r8d0282Level, isR8D0282, r8d0282Ids } from '../shared/social/npcR8d0282'

describe('NPC 周到性', () => {
  it('每人都有周到性记录', () => {
    for (const key of Object.keys(R8D0282)) {
      const v = r8d0282Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0282Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0282)[0]
    const v = r8d0282Of(key)!
    v.text = '污染'
    expect(r8d0282Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0282Of(bad)).toBeNull()
      expect(r8d0282Line(bad)).toBe('')
      expect(r8d0282Level(bad)).toBe(0)
      expect(isR8D0282(bad)).toBe(false)
    }
  })

  it('r8d0282Ids 与表键一致', () => {
    expect(r8d0282Ids()).toEqual(Object.keys(R8D0282))
  })

  it('r8d0282Level / isR8D0282 一致', () => {
    for (const key of Object.keys(R8D0282)) expect(r8d0282Level(key)).toBe(r8d0282Of(key)!.level)
    const hit = Object.keys(R8D0282).find((k) => r8d0282Level(k) >= 2)!
    expect(isR8D0282(hit)).toBe(true)
    expect(isR8D0282('nope')).toBe(false)
  })

  it('r8d0282Line 含文字', () => {
    const key = Object.keys(R8D0282)[0]
    expect(r8d0282Line(key)).toContain(r8d0282Of(key)!.text)
  })
})
