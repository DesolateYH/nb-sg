import { describe, it, expect } from 'vitest'
import { R8D1764, r8d1764Of, r8d1764Line, r8d1764Level, isR8D1764, r8d1764Ids } from '../shared/social/npcR8d1764'

describe('NPC 滑稽品', () => {
  it('每人都有滑稽品记录', () => {
    for (const key of Object.keys(R8D1764)) {
      const v = r8d1764Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1764Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1764)[0]
    const v = r8d1764Of(key)!
    v.text = '污染'
    expect(r8d1764Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1764Of(bad)).toBeNull()
      expect(r8d1764Line(bad)).toBe('')
      expect(r8d1764Level(bad)).toBe(0)
      expect(isR8D1764(bad)).toBe(false)
    }
  })

  it('r8d1764Ids 与表键一致', () => {
    expect(r8d1764Ids()).toEqual(Object.keys(R8D1764))
  })

  it('r8d1764Level / isR8D1764 一致', () => {
    for (const key of Object.keys(R8D1764)) expect(r8d1764Level(key)).toBe(r8d1764Of(key)!.level)
    const hit = Object.keys(R8D1764).find((k) => r8d1764Level(k) >= 4)!
    expect(isR8D1764(hit)).toBe(true)
    expect(isR8D1764('nope')).toBe(false)
  })

  it('r8d1764Line 含文字', () => {
    const key = Object.keys(R8D1764)[0]
    expect(r8d1764Line(key)).toContain(r8d1764Of(key)!.text)
  })
})
