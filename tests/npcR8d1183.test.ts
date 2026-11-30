import { describe, it, expect } from 'vitest'
import { R8D1183, r8d1183Of, r8d1183Line, r8d1183Level, isR8D1183, r8d1183Ids } from '../shared/social/npcR8d1183'

describe('NPC 勤俭情', () => {
  it('每人都有勤俭情记录', () => {
    for (const key of Object.keys(R8D1183)) {
      const v = r8d1183Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1183Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1183)[0]
    const v = r8d1183Of(key)!
    v.text = '污染'
    expect(r8d1183Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1183Of(bad)).toBeNull()
      expect(r8d1183Line(bad)).toBe('')
      expect(r8d1183Level(bad)).toBe(0)
      expect(isR8D1183(bad)).toBe(false)
    }
  })

  it('r8d1183Ids 与表键一致', () => {
    expect(r8d1183Ids()).toEqual(Object.keys(R8D1183))
  })

  it('r8d1183Level / isR8D1183 一致', () => {
    for (const key of Object.keys(R8D1183)) expect(r8d1183Level(key)).toBe(r8d1183Of(key)!.level)
    const hit = Object.keys(R8D1183).find((k) => r8d1183Level(k) >= 3)!
    expect(isR8D1183(hit)).toBe(true)
    expect(isR8D1183('nope')).toBe(false)
  })

  it('r8d1183Line 含文字', () => {
    const key = Object.keys(R8D1183)[0]
    expect(r8d1183Line(key)).toContain(r8d1183Of(key)!.text)
  })
})
