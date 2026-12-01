import { describe, it, expect } from 'vitest'
import { R8D2523, r8d2523Of, r8d2523Line, r8d2523Level, isR8D2523, r8d2523Ids } from '../shared/social/npcR8d2523'

describe('NPC 细致锐', () => {
  it('每人都有细致锐记录', () => {
    for (const key of Object.keys(R8D2523)) {
      const v = r8d2523Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2523Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2523)[0]
    const v = r8d2523Of(key)!
    v.text = '污染'
    expect(r8d2523Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2523Of(bad)).toBeNull()
      expect(r8d2523Line(bad)).toBe('')
      expect(r8d2523Level(bad)).toBe(0)
      expect(isR8D2523(bad)).toBe(false)
    }
  })

  it('r8d2523Ids 与表键一致', () => {
    expect(r8d2523Ids()).toEqual(Object.keys(R8D2523))
  })

  it('r8d2523Level / isR8D2523 一致', () => {
    for (const key of Object.keys(R8D2523)) expect(r8d2523Level(key)).toBe(r8d2523Of(key)!.level)
    const hit = Object.keys(R8D2523).find((k) => r8d2523Level(k) >= 3)!
    expect(isR8D2523(hit)).toBe(true)
    expect(isR8D2523('nope')).toBe(false)
  })

  it('r8d2523Line 含文字', () => {
    const key = Object.keys(R8D2523)[0]
    expect(r8d2523Line(key)).toContain(r8d2523Of(key)!.text)
  })
})
