import { describe, it, expect } from 'vitest'
import { R8D2249, r8d2249Of, r8d2249Line, r8d2249Level, isR8D2249, r8d2249Ids } from '../shared/social/npcR8d2249'

describe('NPC 圆滑态', () => {
  it('每人都有圆滑态记录', () => {
    for (const key of Object.keys(R8D2249)) {
      const v = r8d2249Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2249Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2249)[0]
    const v = r8d2249Of(key)!
    v.text = '污染'
    expect(r8d2249Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2249Of(bad)).toBeNull()
      expect(r8d2249Line(bad)).toBe('')
      expect(r8d2249Level(bad)).toBe(0)
      expect(isR8D2249(bad)).toBe(false)
    }
  })

  it('r8d2249Ids 与表键一致', () => {
    expect(r8d2249Ids()).toEqual(Object.keys(R8D2249))
  })

  it('r8d2249Level / isR8D2249 一致', () => {
    for (const key of Object.keys(R8D2249)) expect(r8d2249Level(key)).toBe(r8d2249Of(key)!.level)
    const hit = Object.keys(R8D2249).find((k) => r8d2249Level(k) >= 4)!
    expect(isR8D2249(hit)).toBe(true)
    expect(isR8D2249('nope')).toBe(false)
  })

  it('r8d2249Line 含文字', () => {
    const key = Object.keys(R8D2249)[0]
    expect(r8d2249Line(key)).toContain(r8d2249Of(key)!.text)
  })
})
