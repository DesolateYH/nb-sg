import { describe, it, expect } from 'vitest'
import { R8D2764, r8d2764Of, r8d2764Line, r8d2764Level, isR8D2764, r8d2764Ids } from '../shared/social/npcR8d2764'

describe('NPC 滑稽朗', () => {
  it('每人都有滑稽朗记录', () => {
    for (const key of Object.keys(R8D2764)) {
      const v = r8d2764Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2764Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2764)[0]
    const v = r8d2764Of(key)!
    v.text = '污染'
    expect(r8d2764Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2764Of(bad)).toBeNull()
      expect(r8d2764Line(bad)).toBe('')
      expect(r8d2764Level(bad)).toBe(0)
      expect(isR8D2764(bad)).toBe(false)
    }
  })

  it('r8d2764Ids 与表键一致', () => {
    expect(r8d2764Ids()).toEqual(Object.keys(R8D2764))
  })

  it('r8d2764Level / isR8D2764 一致', () => {
    for (const key of Object.keys(R8D2764)) expect(r8d2764Level(key)).toBe(r8d2764Of(key)!.level)
    const hit = Object.keys(R8D2764).find((k) => r8d2764Level(k) >= 4)!
    expect(isR8D2764(hit)).toBe(true)
    expect(isR8D2764('nope')).toBe(false)
  })

  it('r8d2764Line 含文字', () => {
    const key = Object.keys(R8D2764)[0]
    expect(r8d2764Line(key)).toContain(r8d2764Of(key)!.text)
  })
})
