import { describe, it, expect } from 'vitest'
import { R8D2459, r8d2459Of, r8d2459Line, r8d2459Level, isR8D2459, r8d2459Ids } from '../shared/social/npcR8d2459'

describe('NPC 纯真魄', () => {
  it('每人都有纯真魄记录', () => {
    for (const key of Object.keys(R8D2459)) {
      const v = r8d2459Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2459Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2459)[0]
    const v = r8d2459Of(key)!
    v.text = '污染'
    expect(r8d2459Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2459Of(bad)).toBeNull()
      expect(r8d2459Line(bad)).toBe('')
      expect(r8d2459Level(bad)).toBe(0)
      expect(isR8D2459(bad)).toBe(false)
    }
  })

  it('r8d2459Ids 与表键一致', () => {
    expect(r8d2459Ids()).toEqual(Object.keys(R8D2459))
  })

  it('r8d2459Level / isR8D2459 一致', () => {
    for (const key of Object.keys(R8D2459)) expect(r8d2459Level(key)).toBe(r8d2459Of(key)!.level)
    const hit = Object.keys(R8D2459).find((k) => r8d2459Level(k) >= 4)!
    expect(isR8D2459(hit)).toBe(true)
    expect(isR8D2459('nope')).toBe(false)
  })

  it('r8d2459Line 含文字', () => {
    const key = Object.keys(R8D2459)[0]
    expect(r8d2459Line(key)).toContain(r8d2459Of(key)!.text)
  })
})
