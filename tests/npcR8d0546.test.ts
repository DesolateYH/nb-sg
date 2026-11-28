import { describe, it, expect } from 'vitest'
import { R8D0546, r8d0546Of, r8d0546Line, r8d0546Level, isR8D0546, r8d0546Ids } from '../shared/social/npcR8d0546'

describe('NPC 机警神', () => {
  it('每人都有机警神记录', () => {
    for (const key of Object.keys(R8D0546)) {
      const v = r8d0546Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0546Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0546)[0]
    const v = r8d0546Of(key)!
    v.text = '污染'
    expect(r8d0546Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0546Of(bad)).toBeNull()
      expect(r8d0546Line(bad)).toBe('')
      expect(r8d0546Level(bad)).toBe(0)
      expect(isR8D0546(bad)).toBe(false)
    }
  })

  it('r8d0546Ids 与表键一致', () => {
    expect(r8d0546Ids()).toEqual(Object.keys(R8D0546))
  })

  it('r8d0546Level / isR8D0546 一致', () => {
    for (const key of Object.keys(R8D0546)) expect(r8d0546Level(key)).toBe(r8d0546Of(key)!.level)
    const hit = Object.keys(R8D0546).find((k) => r8d0546Level(k) >= 1)!
    expect(isR8D0546(hit)).toBe(true)
    expect(isR8D0546('nope')).toBe(false)
  })

  it('r8d0546Line 含文字', () => {
    const key = Object.keys(R8D0546)[0]
    expect(r8d0546Line(key)).toContain(r8d0546Of(key)!.text)
  })
})
