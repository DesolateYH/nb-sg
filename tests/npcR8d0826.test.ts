import { describe, it, expect } from 'vitest'
import { R8D0826, r8d0826Of, r8d0826Line, r8d0826Level, isR8D0826, r8d0826Ids } from '../shared/social/npcR8d0826'

describe('NPC 踏实胆', () => {
  it('每人都有踏实胆记录', () => {
    for (const key of Object.keys(R8D0826)) {
      const v = r8d0826Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0826Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0826)[0]
    const v = r8d0826Of(key)!
    v.text = '污染'
    expect(r8d0826Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0826Of(bad)).toBeNull()
      expect(r8d0826Line(bad)).toBe('')
      expect(r8d0826Level(bad)).toBe(0)
      expect(isR8D0826(bad)).toBe(false)
    }
  })

  it('r8d0826Ids 与表键一致', () => {
    expect(r8d0826Ids()).toEqual(Object.keys(R8D0826))
  })

  it('r8d0826Level / isR8D0826 一致', () => {
    for (const key of Object.keys(R8D0826)) expect(r8d0826Level(key)).toBe(r8d0826Of(key)!.level)
    const hit = Object.keys(R8D0826).find((k) => r8d0826Level(k) >= 1)!
    expect(isR8D0826(hit)).toBe(true)
    expect(isR8D0826('nope')).toBe(false)
  })

  it('r8d0826Line 含文字', () => {
    const key = Object.keys(R8D0826)[0]
    expect(r8d0826Line(key)).toContain(r8d0826Of(key)!.text)
  })
})
