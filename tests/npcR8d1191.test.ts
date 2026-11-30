import { describe, it, expect } from 'vitest'
import { R8D1191, r8d1191Of, r8d1191Line, r8d1191Level, isR8D1191, r8d1191Ids } from '../shared/social/npcR8d1191'

describe('NPC 负责情', () => {
  it('每人都有负责情记录', () => {
    for (const key of Object.keys(R8D1191)) {
      const v = r8d1191Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1191Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1191)[0]
    const v = r8d1191Of(key)!
    v.text = '污染'
    expect(r8d1191Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1191Of(bad)).toBeNull()
      expect(r8d1191Line(bad)).toBe('')
      expect(r8d1191Level(bad)).toBe(0)
      expect(isR8D1191(bad)).toBe(false)
    }
  })

  it('r8d1191Ids 与表键一致', () => {
    expect(r8d1191Ids()).toEqual(Object.keys(R8D1191))
  })

  it('r8d1191Level / isR8D1191 一致', () => {
    for (const key of Object.keys(R8D1191)) expect(r8d1191Level(key)).toBe(r8d1191Of(key)!.level)
    const hit = Object.keys(R8D1191).find((k) => r8d1191Level(k) >= 1)!
    expect(isR8D1191(hit)).toBe(true)
    expect(isR8D1191('nope')).toBe(false)
  })

  it('r8d1191Line 含文字', () => {
    const key = Object.keys(R8D1191)[0]
    expect(r8d1191Line(key)).toContain(r8d1191Of(key)!.text)
  })
})
