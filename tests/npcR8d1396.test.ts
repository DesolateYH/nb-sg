import { describe, it, expect } from 'vitest'
import { R8D1396, r8d1396Of, r8d1396Line, r8d1396Level, isR8D1396, r8d1396Ids } from '../shared/social/npcR8d1396'

describe('NPC 专心念', () => {
  it('每人都有专心念记录', () => {
    for (const key of Object.keys(R8D1396)) {
      const v = r8d1396Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1396Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1396)[0]
    const v = r8d1396Of(key)!
    v.text = '污染'
    expect(r8d1396Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1396Of(bad)).toBeNull()
      expect(r8d1396Line(bad)).toBe('')
      expect(r8d1396Level(bad)).toBe(0)
      expect(isR8D1396(bad)).toBe(false)
    }
  })

  it('r8d1396Ids 与表键一致', () => {
    expect(r8d1396Ids()).toEqual(Object.keys(R8D1396))
  })

  it('r8d1396Level / isR8D1396 一致', () => {
    for (const key of Object.keys(R8D1396)) expect(r8d1396Level(key)).toBe(r8d1396Of(key)!.level)
    const hit = Object.keys(R8D1396).find((k) => r8d1396Level(k) >= 1)!
    expect(isR8D1396(hit)).toBe(true)
    expect(isR8D1396('nope')).toBe(false)
  })

  it('r8d1396Line 含文字', () => {
    const key = Object.keys(R8D1396)[0]
    expect(r8d1396Line(key)).toContain(r8d1396Of(key)!.text)
  })
})
