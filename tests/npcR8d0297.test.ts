import { describe, it, expect } from 'vitest'
import { R8D0297, r8d0297Of, r8d0297Line, r8d0297Level, isR8D0297, r8d0297Ids } from '../shared/social/npcR8d0297'

describe('NPC 恒心性', () => {
  it('每人都有恒心性记录', () => {
    for (const key of Object.keys(R8D0297)) {
      const v = r8d0297Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0297Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0297)[0]
    const v = r8d0297Of(key)!
    v.text = '污染'
    expect(r8d0297Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0297Of(bad)).toBeNull()
      expect(r8d0297Line(bad)).toBe('')
      expect(r8d0297Level(bad)).toBe(0)
      expect(isR8D0297(bad)).toBe(false)
    }
  })

  it('r8d0297Ids 与表键一致', () => {
    expect(r8d0297Ids()).toEqual(Object.keys(R8D0297))
  })

  it('r8d0297Level / isR8D0297 一致', () => {
    for (const key of Object.keys(R8D0297)) expect(r8d0297Level(key)).toBe(r8d0297Of(key)!.level)
    const hit = Object.keys(R8D0297).find((k) => r8d0297Level(k) >= 2)!
    expect(isR8D0297(hit)).toBe(true)
    expect(isR8D0297('nope')).toBe(false)
  })

  it('r8d0297Line 含文字', () => {
    const key = Object.keys(R8D0297)[0]
    expect(r8d0297Line(key)).toContain(r8d0297Of(key)!.text)
  })
})
