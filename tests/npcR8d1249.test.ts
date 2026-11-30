import { describe, it, expect } from 'vitest'
import { R8D1249, r8d1249Of, r8d1249Line, r8d1249Level, isR8D1249, r8d1249Ids } from '../shared/social/npcR8d1249'

describe('NPC 圆滑意', () => {
  it('每人都有圆滑意记录', () => {
    for (const key of Object.keys(R8D1249)) {
      const v = r8d1249Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1249Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1249)[0]
    const v = r8d1249Of(key)!
    v.text = '污染'
    expect(r8d1249Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1249Of(bad)).toBeNull()
      expect(r8d1249Line(bad)).toBe('')
      expect(r8d1249Level(bad)).toBe(0)
      expect(isR8D1249(bad)).toBe(false)
    }
  })

  it('r8d1249Ids 与表键一致', () => {
    expect(r8d1249Ids()).toEqual(Object.keys(R8D1249))
  })

  it('r8d1249Level / isR8D1249 一致', () => {
    for (const key of Object.keys(R8D1249)) expect(r8d1249Level(key)).toBe(r8d1249Of(key)!.level)
    const hit = Object.keys(R8D1249).find((k) => r8d1249Level(k) >= 4)!
    expect(isR8D1249(hit)).toBe(true)
    expect(isR8D1249('nope')).toBe(false)
  })

  it('r8d1249Line 含文字', () => {
    const key = Object.keys(R8D1249)[0]
    expect(r8d1249Line(key)).toContain(r8d1249Of(key)!.text)
  })
})
