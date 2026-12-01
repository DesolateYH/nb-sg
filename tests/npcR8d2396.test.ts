import { describe, it, expect } from 'vitest'
import { R8D2396, r8d2396Of, r8d2396Line, r8d2396Level, isR8D2396, r8d2396Ids } from '../shared/social/npcR8d2396'

describe('NPC 专心魂', () => {
  it('每人都有专心魂记录', () => {
    for (const key of Object.keys(R8D2396)) {
      const v = r8d2396Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2396Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2396)[0]
    const v = r8d2396Of(key)!
    v.text = '污染'
    expect(r8d2396Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2396Of(bad)).toBeNull()
      expect(r8d2396Line(bad)).toBe('')
      expect(r8d2396Level(bad)).toBe(0)
      expect(isR8D2396(bad)).toBe(false)
    }
  })

  it('r8d2396Ids 与表键一致', () => {
    expect(r8d2396Ids()).toEqual(Object.keys(R8D2396))
  })

  it('r8d2396Level / isR8D2396 一致', () => {
    for (const key of Object.keys(R8D2396)) expect(r8d2396Level(key)).toBe(r8d2396Of(key)!.level)
    const hit = Object.keys(R8D2396).find((k) => r8d2396Level(k) >= 1)!
    expect(isR8D2396(hit)).toBe(true)
    expect(isR8D2396('nope')).toBe(false)
  })

  it('r8d2396Line 含文字', () => {
    const key = Object.keys(R8D2396)[0]
    expect(r8d2396Line(key)).toContain(r8d2396Of(key)!.text)
  })
})
