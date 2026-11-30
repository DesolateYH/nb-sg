import { describe, it, expect } from 'vitest'
import { R8D1826, r8d1826Of, r8d1826Line, r8d1826Level, isR8D1826, r8d1826Ids } from '../shared/social/npcR8d1826'

describe('NPC 踏实格', () => {
  it('每人都有踏实格记录', () => {
    for (const key of Object.keys(R8D1826)) {
      const v = r8d1826Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1826Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1826)[0]
    const v = r8d1826Of(key)!
    v.text = '污染'
    expect(r8d1826Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1826Of(bad)).toBeNull()
      expect(r8d1826Line(bad)).toBe('')
      expect(r8d1826Level(bad)).toBe(0)
      expect(isR8D1826(bad)).toBe(false)
    }
  })

  it('r8d1826Ids 与表键一致', () => {
    expect(r8d1826Ids()).toEqual(Object.keys(R8D1826))
  })

  it('r8d1826Level / isR8D1826 一致', () => {
    for (const key of Object.keys(R8D1826)) expect(r8d1826Level(key)).toBe(r8d1826Of(key)!.level)
    const hit = Object.keys(R8D1826).find((k) => r8d1826Level(k) >= 1)!
    expect(isR8D1826(hit)).toBe(true)
    expect(isR8D1826('nope')).toBe(false)
  })

  it('r8d1826Line 含文字', () => {
    const key = Object.keys(R8D1826)[0]
    expect(r8d1826Line(key)).toContain(r8d1826Of(key)!.text)
  })
})
