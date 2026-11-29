import { describe, it, expect } from 'vitest'
import { R8D0764, r8d0764Of, r8d0764Line, r8d0764Level, isR8D0764, r8d0764Ids } from '../shared/social/npcR8d0764'

describe('NPC 滑稽骨', () => {
  it('每人都有滑稽骨记录', () => {
    for (const key of Object.keys(R8D0764)) {
      const v = r8d0764Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0764Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0764)[0]
    const v = r8d0764Of(key)!
    v.text = '污染'
    expect(r8d0764Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0764Of(bad)).toBeNull()
      expect(r8d0764Line(bad)).toBe('')
      expect(r8d0764Level(bad)).toBe(0)
      expect(isR8D0764(bad)).toBe(false)
    }
  })

  it('r8d0764Ids 与表键一致', () => {
    expect(r8d0764Ids()).toEqual(Object.keys(R8D0764))
  })

  it('r8d0764Level / isR8D0764 一致', () => {
    for (const key of Object.keys(R8D0764)) expect(r8d0764Level(key)).toBe(r8d0764Of(key)!.level)
    const hit = Object.keys(R8D0764).find((k) => r8d0764Level(k) >= 4)!
    expect(isR8D0764(hit)).toBe(true)
    expect(isR8D0764('nope')).toBe(false)
  })

  it('r8d0764Line 含文字', () => {
    const key = Object.keys(R8D0764)[0]
    expect(r8d0764Line(key)).toContain(r8d0764Of(key)!.text)
  })
})
