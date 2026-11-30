import { describe, it, expect } from 'vitest'
import { R8D1240, r8d1240Of, r8d1240Line, r8d1240Level, isR8D1240, r8d1240Ids } from '../shared/social/npcR8d1240'

describe('NPC 亲切意', () => {
  it('每人都有亲切意记录', () => {
    for (const key of Object.keys(R8D1240)) {
      const v = r8d1240Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1240Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1240)[0]
    const v = r8d1240Of(key)!
    v.text = '污染'
    expect(r8d1240Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1240Of(bad)).toBeNull()
      expect(r8d1240Line(bad)).toBe('')
      expect(r8d1240Level(bad)).toBe(0)
      expect(isR8D1240(bad)).toBe(false)
    }
  })

  it('r8d1240Ids 与表键一致', () => {
    expect(r8d1240Ids()).toEqual(Object.keys(R8D1240))
  })

  it('r8d1240Level / isR8D1240 一致', () => {
    for (const key of Object.keys(R8D1240)) expect(r8d1240Level(key)).toBe(r8d1240Of(key)!.level)
    const hit = Object.keys(R8D1240).find((k) => r8d1240Level(k) >= 5)!
    expect(isR8D1240(hit)).toBe(true)
    expect(isR8D1240('nope')).toBe(false)
  })

  it('r8d1240Line 含文字', () => {
    const key = Object.keys(R8D1240)[0]
    expect(r8d1240Line(key)).toContain(r8d1240Of(key)!.text)
  })
})
