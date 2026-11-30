import { describe, it, expect } from 'vitest'
import { R8D1389, r8d1389Of, r8d1389Line, r8d1389Level, isR8D1389, r8d1389Ids } from '../shared/social/npcR8d1389'

describe('NPC 守信念', () => {
  it('每人都有守信念记录', () => {
    for (const key of Object.keys(R8D1389)) {
      const v = r8d1389Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1389Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1389)[0]
    const v = r8d1389Of(key)!
    v.text = '污染'
    expect(r8d1389Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1389Of(bad)).toBeNull()
      expect(r8d1389Line(bad)).toBe('')
      expect(r8d1389Level(bad)).toBe(0)
      expect(isR8D1389(bad)).toBe(false)
    }
  })

  it('r8d1389Ids 与表键一致', () => {
    expect(r8d1389Ids()).toEqual(Object.keys(R8D1389))
  })

  it('r8d1389Level / isR8D1389 一致', () => {
    for (const key of Object.keys(R8D1389)) expect(r8d1389Level(key)).toBe(r8d1389Of(key)!.level)
    const hit = Object.keys(R8D1389).find((k) => r8d1389Level(k) >= 4)!
    expect(isR8D1389(hit)).toBe(true)
    expect(isR8D1389('nope')).toBe(false)
  })

  it('r8d1389Line 含文字', () => {
    const key = Object.keys(R8D1389)[0]
    expect(r8d1389Line(key)).toContain(r8d1389Of(key)!.text)
  })
})
