import { describe, it, expect } from 'vitest'
import { R8D1418, r8d1418Of, r8d1418Line, r8d1418Level, isR8D1418, r8d1418Ids } from '../shared/social/npcR8d1418'

describe('NPC 勤勉思', () => {
  it('每人都有勤勉思记录', () => {
    for (const key of Object.keys(R8D1418)) {
      const v = r8d1418Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1418Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1418)[0]
    const v = r8d1418Of(key)!
    v.text = '污染'
    expect(r8d1418Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1418Of(bad)).toBeNull()
      expect(r8d1418Line(bad)).toBe('')
      expect(r8d1418Level(bad)).toBe(0)
      expect(isR8D1418(bad)).toBe(false)
    }
  })

  it('r8d1418Ids 与表键一致', () => {
    expect(r8d1418Ids()).toEqual(Object.keys(R8D1418))
  })

  it('r8d1418Level / isR8D1418 一致', () => {
    for (const key of Object.keys(R8D1418)) expect(r8d1418Level(key)).toBe(r8d1418Of(key)!.level)
    const hit = Object.keys(R8D1418).find((k) => r8d1418Level(k) >= 3)!
    expect(isR8D1418(hit)).toBe(true)
    expect(isR8D1418('nope')).toBe(false)
  })

  it('r8d1418Line 含文字', () => {
    const key = Object.keys(R8D1418)[0]
    expect(r8d1418Line(key)).toContain(r8d1418Of(key)!.text)
  })
})
