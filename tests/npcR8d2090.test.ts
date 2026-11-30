import { describe, it, expect } from 'vitest'
import { R8D2090, r8d2090Of, r8d2090Line, r8d2090Level, isR8D2090, r8d2090Ids } from '../shared/social/npcR8d2090'

describe('NPC 守时风', () => {
  it('每人都有守时风记录', () => {
    for (const key of Object.keys(R8D2090)) {
      const v = r8d2090Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2090Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2090)[0]
    const v = r8d2090Of(key)!
    v.text = '污染'
    expect(r8d2090Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2090Of(bad)).toBeNull()
      expect(r8d2090Line(bad)).toBe('')
      expect(r8d2090Level(bad)).toBe(0)
      expect(isR8D2090(bad)).toBe(false)
    }
  })

  it('r8d2090Ids 与表键一致', () => {
    expect(r8d2090Ids()).toEqual(Object.keys(R8D2090))
  })

  it('r8d2090Level / isR8D2090 一致', () => {
    for (const key of Object.keys(R8D2090)) expect(r8d2090Level(key)).toBe(r8d2090Of(key)!.level)
    const hit = Object.keys(R8D2090).find((k) => r8d2090Level(k) >= 5)!
    expect(isR8D2090(hit)).toBe(true)
    expect(isR8D2090('nope')).toBe(false)
  })

  it('r8d2090Line 含文字', () => {
    const key = Object.keys(R8D2090)[0]
    expect(r8d2090Line(key)).toContain(r8d2090Of(key)!.text)
  })
})
