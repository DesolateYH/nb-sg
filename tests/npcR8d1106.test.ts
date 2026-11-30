import { describe, it, expect } from 'vitest'
import { R8D1106, r8d1106Of, r8d1106Line, r8d1106Level, isR8D1106, r8d1106Ids } from '../shared/social/npcR8d1106'

describe('NPC 果敢情', () => {
  it('每人都有果敢情记录', () => {
    for (const key of Object.keys(R8D1106)) {
      const v = r8d1106Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1106Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1106)[0]
    const v = r8d1106Of(key)!
    v.text = '污染'
    expect(r8d1106Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1106Of(bad)).toBeNull()
      expect(r8d1106Line(bad)).toBe('')
      expect(r8d1106Level(bad)).toBe(0)
      expect(isR8D1106(bad)).toBe(false)
    }
  })

  it('r8d1106Ids 与表键一致', () => {
    expect(r8d1106Ids()).toEqual(Object.keys(R8D1106))
  })

  it('r8d1106Level / isR8D1106 一致', () => {
    for (const key of Object.keys(R8D1106)) expect(r8d1106Level(key)).toBe(r8d1106Of(key)!.level)
    const hit = Object.keys(R8D1106).find((k) => r8d1106Level(k) >= 1)!
    expect(isR8D1106(hit)).toBe(true)
    expect(isR8D1106('nope')).toBe(false)
  })

  it('r8d1106Line 含文字', () => {
    const key = Object.keys(R8D1106)[0]
    expect(r8d1106Line(key)).toContain(r8d1106Of(key)!.text)
  })
})
