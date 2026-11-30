import { describe, it, expect } from 'vitest'
import { R8D1528, r8d1528Of, r8d1528Line, r8d1528Level, isR8D1528, r8d1528Ids } from '../shared/social/npcR8d1528'

describe('NPC 老实见', () => {
  it('每人都有老实见记录', () => {
    for (const key of Object.keys(R8D1528)) {
      const v = r8d1528Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1528Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1528)[0]
    const v = r8d1528Of(key)!
    v.text = '污染'
    expect(r8d1528Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1528Of(bad)).toBeNull()
      expect(r8d1528Line(bad)).toBe('')
      expect(r8d1528Level(bad)).toBe(0)
      expect(isR8D1528(bad)).toBe(false)
    }
  })

  it('r8d1528Ids 与表键一致', () => {
    expect(r8d1528Ids()).toEqual(Object.keys(R8D1528))
  })

  it('r8d1528Level / isR8D1528 一致', () => {
    for (const key of Object.keys(R8D1528)) expect(r8d1528Level(key)).toBe(r8d1528Of(key)!.level)
    const hit = Object.keys(R8D1528).find((k) => r8d1528Level(k) >= 3)!
    expect(isR8D1528(hit)).toBe(true)
    expect(isR8D1528('nope')).toBe(false)
  })

  it('r8d1528Line 含文字', () => {
    const key = Object.keys(R8D1528)[0]
    expect(r8d1528Line(key)).toContain(r8d1528Of(key)!.text)
  })
})
