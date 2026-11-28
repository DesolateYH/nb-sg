import { describe, it, expect } from 'vitest'
import { R8D0458, r8d0458Of, r8d0458Line, r8d0458Level, isR8D0458, r8d0458Ids } from '../shared/social/npcR8d0458'

describe('NPC 善良气', () => {
  it('每人都有善良气记录', () => {
    for (const key of Object.keys(R8D0458)) {
      const v = r8d0458Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0458Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0458)[0]
    const v = r8d0458Of(key)!
    v.text = '污染'
    expect(r8d0458Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0458Of(bad)).toBeNull()
      expect(r8d0458Line(bad)).toBe('')
      expect(r8d0458Level(bad)).toBe(0)
      expect(isR8D0458(bad)).toBe(false)
    }
  })

  it('r8d0458Ids 与表键一致', () => {
    expect(r8d0458Ids()).toEqual(Object.keys(R8D0458))
  })

  it('r8d0458Level / isR8D0458 一致', () => {
    for (const key of Object.keys(R8D0458)) expect(r8d0458Level(key)).toBe(r8d0458Of(key)!.level)
    const hit = Object.keys(R8D0458).find((k) => r8d0458Level(k) >= 3)!
    expect(isR8D0458(hit)).toBe(true)
    expect(isR8D0458('nope')).toBe(false)
  })

  it('r8d0458Line 含文字', () => {
    const key = Object.keys(R8D0458)[0]
    expect(r8d0458Line(key)).toContain(r8d0458Of(key)!.text)
  })
})
