import { describe, it, expect } from 'vitest'
import { R8D0321, r8d0321Of, r8d0321Line, r8d0321Level, isR8D0321, r8d0321Ids } from '../shared/social/npcR8d0321'

describe('NPC 认真心', () => {
  it('每人都有认真心记录', () => {
    for (const key of Object.keys(R8D0321)) {
      const v = r8d0321Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0321Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0321)[0]
    const v = r8d0321Of(key)!
    v.text = '污染'
    expect(r8d0321Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0321Of(bad)).toBeNull()
      expect(r8d0321Line(bad)).toBe('')
      expect(r8d0321Level(bad)).toBe(0)
      expect(isR8D0321(bad)).toBe(false)
    }
  })

  it('r8d0321Ids 与表键一致', () => {
    expect(r8d0321Ids()).toEqual(Object.keys(R8D0321))
  })

  it('r8d0321Level / isR8D0321 一致', () => {
    for (const key of Object.keys(R8D0321)) expect(r8d0321Level(key)).toBe(r8d0321Of(key)!.level)
    const hit = Object.keys(R8D0321).find((k) => r8d0321Level(k) >= 1)!
    expect(isR8D0321(hit)).toBe(true)
    expect(isR8D0321('nope')).toBe(false)
  })

  it('r8d0321Line 含文字', () => {
    const key = Object.keys(R8D0321)[0]
    expect(r8d0321Line(key)).toContain(r8d0321Of(key)!.text)
  })
})
