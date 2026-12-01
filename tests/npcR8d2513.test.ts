import { describe, it, expect } from 'vitest'
import { R8D2513, r8d2513Of, r8d2513Line, r8d2513Level, isR8D2513, r8d2513Ids } from '../shared/social/npcR8d2513'

describe('NPC 果断锐', () => {
  it('每人都有果断锐记录', () => {
    for (const key of Object.keys(R8D2513)) {
      const v = r8d2513Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2513Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2513)[0]
    const v = r8d2513Of(key)!
    v.text = '污染'
    expect(r8d2513Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2513Of(bad)).toBeNull()
      expect(r8d2513Line(bad)).toBe('')
      expect(r8d2513Level(bad)).toBe(0)
      expect(isR8D2513(bad)).toBe(false)
    }
  })

  it('r8d2513Ids 与表键一致', () => {
    expect(r8d2513Ids()).toEqual(Object.keys(R8D2513))
  })

  it('r8d2513Level / isR8D2513 一致', () => {
    for (const key of Object.keys(R8D2513)) expect(r8d2513Level(key)).toBe(r8d2513Of(key)!.level)
    const hit = Object.keys(R8D2513).find((k) => r8d2513Level(k) >= 3)!
    expect(isR8D2513(hit)).toBe(true)
    expect(isR8D2513('nope')).toBe(false)
  })

  it('r8d2513Line 含文字', () => {
    const key = Object.keys(R8D2513)[0]
    expect(r8d2513Line(key)).toContain(r8d2513Of(key)!.text)
  })
})
