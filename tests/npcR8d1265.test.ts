import { describe, it, expect } from 'vitest'
import { R8D1265, r8d1265Of, r8d1265Line, r8d1265Level, isR8D1265, r8d1265Ids } from '../shared/social/npcR8d1265'

describe('NPC 自信意', () => {
  it('每人都有自信意记录', () => {
    for (const key of Object.keys(R8D1265)) {
      const v = r8d1265Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1265Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1265)[0]
    const v = r8d1265Of(key)!
    v.text = '污染'
    expect(r8d1265Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1265Of(bad)).toBeNull()
      expect(r8d1265Line(bad)).toBe('')
      expect(r8d1265Level(bad)).toBe(0)
      expect(isR8D1265(bad)).toBe(false)
    }
  })

  it('r8d1265Ids 与表键一致', () => {
    expect(r8d1265Ids()).toEqual(Object.keys(R8D1265))
  })

  it('r8d1265Level / isR8D1265 一致', () => {
    for (const key of Object.keys(R8D1265)) expect(r8d1265Level(key)).toBe(r8d1265Of(key)!.level)
    const hit = Object.keys(R8D1265).find((k) => r8d1265Level(k) >= 5)!
    expect(isR8D1265(hit)).toBe(true)
    expect(isR8D1265('nope')).toBe(false)
  })

  it('r8d1265Line 含文字', () => {
    const key = Object.keys(R8D1265)[0]
    expect(r8d1265Line(key)).toContain(r8d1265Of(key)!.text)
  })
})
