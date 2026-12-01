import { describe, it, expect } from 'vitest'
import { R8D2588, r8d2588Of, r8d2588Line, r8d2588Level, isR8D2588, r8d2588Ids } from '../shared/social/npcR8d2588'

describe('NPC 清白锐', () => {
  it('每人都有清白锐记录', () => {
    for (const key of Object.keys(R8D2588)) {
      const v = r8d2588Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2588Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2588)[0]
    const v = r8d2588Of(key)!
    v.text = '污染'
    expect(r8d2588Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2588Of(bad)).toBeNull()
      expect(r8d2588Line(bad)).toBe('')
      expect(r8d2588Level(bad)).toBe(0)
      expect(isR8D2588(bad)).toBe(false)
    }
  })

  it('r8d2588Ids 与表键一致', () => {
    expect(r8d2588Ids()).toEqual(Object.keys(R8D2588))
  })

  it('r8d2588Level / isR8D2588 一致', () => {
    for (const key of Object.keys(R8D2588)) expect(r8d2588Level(key)).toBe(r8d2588Of(key)!.level)
    const hit = Object.keys(R8D2588).find((k) => r8d2588Level(k) >= 3)!
    expect(isR8D2588(hit)).toBe(true)
    expect(isR8D2588('nope')).toBe(false)
  })

  it('r8d2588Line 含文字', () => {
    const key = Object.keys(R8D2588)[0]
    expect(r8d2588Line(key)).toContain(r8d2588Of(key)!.text)
  })
})
