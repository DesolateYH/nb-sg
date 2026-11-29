import { describe, it, expect } from 'vitest'
import { R8D0671, r8d0671Of, r8d0671Line, r8d0671Level, isR8D0671, r8d0671Ids } from '../shared/social/npcR8d0671'

describe('NPC 大胆韵', () => {
  it('每人都有大胆韵记录', () => {
    for (const key of Object.keys(R8D0671)) {
      const v = r8d0671Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0671Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0671)[0]
    const v = r8d0671Of(key)!
    v.text = '污染'
    expect(r8d0671Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0671Of(bad)).toBeNull()
      expect(r8d0671Line(bad)).toBe('')
      expect(r8d0671Level(bad)).toBe(0)
      expect(isR8D0671(bad)).toBe(false)
    }
  })

  it('r8d0671Ids 与表键一致', () => {
    expect(r8d0671Ids()).toEqual(Object.keys(R8D0671))
  })

  it('r8d0671Level / isR8D0671 一致', () => {
    for (const key of Object.keys(R8D0671)) expect(r8d0671Level(key)).toBe(r8d0671Of(key)!.level)
    const hit = Object.keys(R8D0671).find((k) => r8d0671Level(k) >= 1)!
    expect(isR8D0671(hit)).toBe(true)
    expect(isR8D0671('nope')).toBe(false)
  })

  it('r8d0671Line 含文字', () => {
    const key = Object.keys(R8D0671)[0]
    expect(r8d0671Line(key)).toContain(r8d0671Of(key)!.text)
  })
})
