import { describe, it, expect } from 'vitest'
import { R8D2528, r8d2528Of, r8d2528Line, r8d2528Level, isR8D2528, r8d2528Ids } from '../shared/social/npcR8d2528'

describe('NPC 老实锐', () => {
  it('每人都有老实锐记录', () => {
    for (const key of Object.keys(R8D2528)) {
      const v = r8d2528Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2528Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2528)[0]
    const v = r8d2528Of(key)!
    v.text = '污染'
    expect(r8d2528Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2528Of(bad)).toBeNull()
      expect(r8d2528Line(bad)).toBe('')
      expect(r8d2528Level(bad)).toBe(0)
      expect(isR8D2528(bad)).toBe(false)
    }
  })

  it('r8d2528Ids 与表键一致', () => {
    expect(r8d2528Ids()).toEqual(Object.keys(R8D2528))
  })

  it('r8d2528Level / isR8D2528 一致', () => {
    for (const key of Object.keys(R8D2528)) expect(r8d2528Level(key)).toBe(r8d2528Of(key)!.level)
    const hit = Object.keys(R8D2528).find((k) => r8d2528Level(k) >= 3)!
    expect(isR8D2528(hit)).toBe(true)
    expect(isR8D2528('nope')).toBe(false)
  })

  it('r8d2528Line 含文字', () => {
    const key = Object.keys(R8D2528)[0]
    expect(r8d2528Line(key)).toContain(r8d2528Of(key)!.text)
  })
})
