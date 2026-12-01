import { describe, it, expect } from 'vitest'
import { R8D2826, r8d2826Of, r8d2826Line, r8d2826Level, isR8D2826, r8d2826Ids } from '../shared/social/npcR8d2826'

describe('NPC 踏实肃', () => {
  it('每人都有踏实肃记录', () => {
    for (const key of Object.keys(R8D2826)) {
      const v = r8d2826Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2826Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2826)[0]
    const v = r8d2826Of(key)!
    v.text = '污染'
    expect(r8d2826Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2826Of(bad)).toBeNull()
      expect(r8d2826Line(bad)).toBe('')
      expect(r8d2826Level(bad)).toBe(0)
      expect(isR8D2826(bad)).toBe(false)
    }
  })

  it('r8d2826Ids 与表键一致', () => {
    expect(r8d2826Ids()).toEqual(Object.keys(R8D2826))
  })

  it('r8d2826Level / isR8D2826 一致', () => {
    for (const key of Object.keys(R8D2826)) expect(r8d2826Level(key)).toBe(r8d2826Of(key)!.level)
    const hit = Object.keys(R8D2826).find((k) => r8d2826Level(k) >= 1)!
    expect(isR8D2826(hit)).toBe(true)
    expect(isR8D2826('nope')).toBe(false)
  })

  it('r8d2826Line 含文字', () => {
    const key = Object.keys(R8D2826)[0]
    expect(r8d2826Line(key)).toContain(r8d2826Of(key)!.text)
  })
})
