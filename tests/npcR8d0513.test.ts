import { describe, it, expect } from 'vitest'
import { R8D0513, r8d0513Of, r8d0513Line, r8d0513Level, isR8D0513, r8d0513Ids } from '../shared/social/npcR8d0513'

describe('NPC 果断神', () => {
  it('每人都有果断神记录', () => {
    for (const key of Object.keys(R8D0513)) {
      const v = r8d0513Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0513Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0513)[0]
    const v = r8d0513Of(key)!
    v.text = '污染'
    expect(r8d0513Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0513Of(bad)).toBeNull()
      expect(r8d0513Line(bad)).toBe('')
      expect(r8d0513Level(bad)).toBe(0)
      expect(isR8D0513(bad)).toBe(false)
    }
  })

  it('r8d0513Ids 与表键一致', () => {
    expect(r8d0513Ids()).toEqual(Object.keys(R8D0513))
  })

  it('r8d0513Level / isR8D0513 一致', () => {
    for (const key of Object.keys(R8D0513)) expect(r8d0513Level(key)).toBe(r8d0513Of(key)!.level)
    const hit = Object.keys(R8D0513).find((k) => r8d0513Level(k) >= 3)!
    expect(isR8D0513(hit)).toBe(true)
    expect(isR8D0513('nope')).toBe(false)
  })

  it('r8d0513Line 含文字', () => {
    const key = Object.keys(R8D0513)[0]
    expect(r8d0513Line(key)).toContain(r8d0513Of(key)!.text)
  })
})
