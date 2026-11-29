import { describe, it, expect } from 'vitest'
import { R8D0840, r8d0840Of, r8d0840Line, r8d0840Level, isR8D0840, r8d0840Ids } from '../shared/social/npcR8d0840'

describe('NPC 亲切胆', () => {
  it('每人都有亲切胆记录', () => {
    for (const key of Object.keys(R8D0840)) {
      const v = r8d0840Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0840Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0840)[0]
    const v = r8d0840Of(key)!
    v.text = '污染'
    expect(r8d0840Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0840Of(bad)).toBeNull()
      expect(r8d0840Line(bad)).toBe('')
      expect(r8d0840Level(bad)).toBe(0)
      expect(isR8D0840(bad)).toBe(false)
    }
  })

  it('r8d0840Ids 与表键一致', () => {
    expect(r8d0840Ids()).toEqual(Object.keys(R8D0840))
  })

  it('r8d0840Level / isR8D0840 一致', () => {
    for (const key of Object.keys(R8D0840)) expect(r8d0840Level(key)).toBe(r8d0840Of(key)!.level)
    const hit = Object.keys(R8D0840).find((k) => r8d0840Level(k) >= 5)!
    expect(isR8D0840(hit)).toBe(true)
    expect(isR8D0840('nope')).toBe(false)
  })

  it('r8d0840Line 含文字', () => {
    const key = Object.keys(R8D0840)[0]
    expect(r8d0840Line(key)).toContain(r8d0840Of(key)!.text)
  })
})
