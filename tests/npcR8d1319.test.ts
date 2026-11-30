import { describe, it, expect } from 'vitest'
import { R8D1319, r8d1319Of, r8d1319Line, r8d1319Level, isR8D1319, r8d1319Ids } from '../shared/social/npcR8d1319'

describe('NPC 勤快念', () => {
  it('每人都有勤快念记录', () => {
    for (const key of Object.keys(R8D1319)) {
      const v = r8d1319Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1319Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1319)[0]
    const v = r8d1319Of(key)!
    v.text = '污染'
    expect(r8d1319Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1319Of(bad)).toBeNull()
      expect(r8d1319Line(bad)).toBe('')
      expect(r8d1319Level(bad)).toBe(0)
      expect(isR8D1319(bad)).toBe(false)
    }
  })

  it('r8d1319Ids 与表键一致', () => {
    expect(r8d1319Ids()).toEqual(Object.keys(R8D1319))
  })

  it('r8d1319Level / isR8D1319 一致', () => {
    for (const key of Object.keys(R8D1319)) expect(r8d1319Level(key)).toBe(r8d1319Of(key)!.level)
    const hit = Object.keys(R8D1319).find((k) => r8d1319Level(k) >= 4)!
    expect(isR8D1319(hit)).toBe(true)
    expect(isR8D1319('nope')).toBe(false)
  })

  it('r8d1319Line 含文字', () => {
    const key = Object.keys(R8D1319)[0]
    expect(r8d1319Line(key)).toContain(r8d1319Of(key)!.text)
  })
})
