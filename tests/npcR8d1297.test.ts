import { describe, it, expect } from 'vitest'
import { R8D1297, r8d1297Of, r8d1297Line, r8d1297Level, isR8D1297, r8d1297Ids } from '../shared/social/npcR8d1297'

describe('NPC 恒心意', () => {
  it('每人都有恒心意记录', () => {
    for (const key of Object.keys(R8D1297)) {
      const v = r8d1297Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1297Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1297)[0]
    const v = r8d1297Of(key)!
    v.text = '污染'
    expect(r8d1297Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1297Of(bad)).toBeNull()
      expect(r8d1297Line(bad)).toBe('')
      expect(r8d1297Level(bad)).toBe(0)
      expect(isR8D1297(bad)).toBe(false)
    }
  })

  it('r8d1297Ids 与表键一致', () => {
    expect(r8d1297Ids()).toEqual(Object.keys(R8D1297))
  })

  it('r8d1297Level / isR8D1297 一致', () => {
    for (const key of Object.keys(R8D1297)) expect(r8d1297Level(key)).toBe(r8d1297Of(key)!.level)
    const hit = Object.keys(R8D1297).find((k) => r8d1297Level(k) >= 2)!
    expect(isR8D1297(hit)).toBe(true)
    expect(isR8D1297('nope')).toBe(false)
  })

  it('r8d1297Line 含文字', () => {
    const key = Object.keys(R8D1297)[0]
    expect(r8d1297Line(key)).toContain(r8d1297Of(key)!.text)
  })
})
