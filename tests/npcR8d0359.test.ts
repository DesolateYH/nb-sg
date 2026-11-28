import { describe, it, expect } from 'vitest'
import { R8D0359, r8d0359Of, r8d0359Line, r8d0359Level, isR8D0359, r8d0359Ids } from '../shared/social/npcR8d0359'

describe('NPC 纯真心', () => {
  it('每人都有纯真心记录', () => {
    for (const key of Object.keys(R8D0359)) {
      const v = r8d0359Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0359Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0359)[0]
    const v = r8d0359Of(key)!
    v.text = '污染'
    expect(r8d0359Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0359Of(bad)).toBeNull()
      expect(r8d0359Line(bad)).toBe('')
      expect(r8d0359Level(bad)).toBe(0)
      expect(isR8D0359(bad)).toBe(false)
    }
  })

  it('r8d0359Ids 与表键一致', () => {
    expect(r8d0359Ids()).toEqual(Object.keys(R8D0359))
  })

  it('r8d0359Level / isR8D0359 一致', () => {
    for (const key of Object.keys(R8D0359)) expect(r8d0359Level(key)).toBe(r8d0359Of(key)!.level)
    const hit = Object.keys(R8D0359).find((k) => r8d0359Level(k) >= 4)!
    expect(isR8D0359(hit)).toBe(true)
    expect(isR8D0359('nope')).toBe(false)
  })

  it('r8d0359Line 含文字', () => {
    const key = Object.keys(R8D0359)[0]
    expect(r8d0359Line(key)).toContain(r8d0359Of(key)!.text)
  })
})
