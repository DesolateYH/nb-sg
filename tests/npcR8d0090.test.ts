import { describe, it, expect } from 'vitest'
import { R8D0090, r8d0090Of, r8d0090Line, r8d0090Level, isR8D0090, r8d0090Ids } from '../shared/social/npcR8d0090'

describe('NPC 守时度', () => {
  it('每人都有守时度记录', () => {
    for (const key of Object.keys(R8D0090)) {
      const v = r8d0090Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0090Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0090)[0]
    const v = r8d0090Of(key)!
    v.text = '污染'
    expect(r8d0090Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0090Of(bad)).toBeNull()
      expect(r8d0090Line(bad)).toBe('')
      expect(r8d0090Level(bad)).toBe(0)
      expect(isR8D0090(bad)).toBe(false)
    }
  })

  it('r8d0090Ids 与表键一致', () => {
    expect(r8d0090Ids()).toEqual(Object.keys(R8D0090))
  })

  it('r8d0090Level / isR8D0090 一致', () => {
    for (const key of Object.keys(R8D0090)) expect(r8d0090Level(key)).toBe(r8d0090Of(key)!.level)
    const hit = Object.keys(R8D0090).find((k) => r8d0090Level(k) >= 5)!
    expect(isR8D0090(hit)).toBe(true)
    expect(isR8D0090('nope')).toBe(false)
  })

  it('r8d0090Line 含文字', () => {
    const key = Object.keys(R8D0090)[0]
    expect(r8d0090Line(key)).toContain(r8d0090Of(key)!.text)
  })
})
