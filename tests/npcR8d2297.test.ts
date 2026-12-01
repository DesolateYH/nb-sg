import { describe, it, expect } from 'vitest'
import { R8D2297, r8d2297Of, r8d2297Line, r8d2297Level, isR8D2297, r8d2297Ids } from '../shared/social/npcR8d2297'

describe('NPC 恒心态', () => {
  it('每人都有恒心态记录', () => {
    for (const key of Object.keys(R8D2297)) {
      const v = r8d2297Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2297Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2297)[0]
    const v = r8d2297Of(key)!
    v.text = '污染'
    expect(r8d2297Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2297Of(bad)).toBeNull()
      expect(r8d2297Line(bad)).toBe('')
      expect(r8d2297Level(bad)).toBe(0)
      expect(isR8D2297(bad)).toBe(false)
    }
  })

  it('r8d2297Ids 与表键一致', () => {
    expect(r8d2297Ids()).toEqual(Object.keys(R8D2297))
  })

  it('r8d2297Level / isR8D2297 一致', () => {
    for (const key of Object.keys(R8D2297)) expect(r8d2297Level(key)).toBe(r8d2297Of(key)!.level)
    const hit = Object.keys(R8D2297).find((k) => r8d2297Level(k) >= 2)!
    expect(isR8D2297(hit)).toBe(true)
    expect(isR8D2297('nope')).toBe(false)
  })

  it('r8d2297Line 含文字', () => {
    const key = Object.keys(R8D2297)[0]
    expect(r8d2297Line(key)).toContain(r8d2297Of(key)!.text)
  })
})
