import { describe, it, expect } from 'vitest'
import { R8D1588, r8d1588Of, r8d1588Line, r8d1588Level, isR8D1588, r8d1588Ids } from '../shared/social/npcR8d1588'

describe('NPC 清白见', () => {
  it('每人都有清白见记录', () => {
    for (const key of Object.keys(R8D1588)) {
      const v = r8d1588Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1588Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1588)[0]
    const v = r8d1588Of(key)!
    v.text = '污染'
    expect(r8d1588Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1588Of(bad)).toBeNull()
      expect(r8d1588Line(bad)).toBe('')
      expect(r8d1588Level(bad)).toBe(0)
      expect(isR8D1588(bad)).toBe(false)
    }
  })

  it('r8d1588Ids 与表键一致', () => {
    expect(r8d1588Ids()).toEqual(Object.keys(R8D1588))
  })

  it('r8d1588Level / isR8D1588 一致', () => {
    for (const key of Object.keys(R8D1588)) expect(r8d1588Level(key)).toBe(r8d1588Of(key)!.level)
    const hit = Object.keys(R8D1588).find((k) => r8d1588Level(k) >= 3)!
    expect(isR8D1588(hit)).toBe(true)
    expect(isR8D1588('nope')).toBe(false)
  })

  it('r8d1588Line 含文字', () => {
    const key = Object.keys(R8D1588)[0]
    expect(r8d1588Line(key)).toContain(r8d1588Of(key)!.text)
  })
})
