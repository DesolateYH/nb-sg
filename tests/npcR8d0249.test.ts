import { describe, it, expect } from 'vitest'
import { R8D0249, r8d0249Of, r8d0249Line, r8d0249Level, isR8D0249, r8d0249Ids } from '../shared/social/npcR8d0249'

describe('NPC 圆滑性', () => {
  it('每人都有圆滑性记录', () => {
    for (const key of Object.keys(R8D0249)) {
      const v = r8d0249Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0249Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0249)[0]
    const v = r8d0249Of(key)!
    v.text = '污染'
    expect(r8d0249Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0249Of(bad)).toBeNull()
      expect(r8d0249Line(bad)).toBe('')
      expect(r8d0249Level(bad)).toBe(0)
      expect(isR8D0249(bad)).toBe(false)
    }
  })

  it('r8d0249Ids 与表键一致', () => {
    expect(r8d0249Ids()).toEqual(Object.keys(R8D0249))
  })

  it('r8d0249Level / isR8D0249 一致', () => {
    for (const key of Object.keys(R8D0249)) expect(r8d0249Level(key)).toBe(r8d0249Of(key)!.level)
    const hit = Object.keys(R8D0249).find((k) => r8d0249Level(k) >= 4)!
    expect(isR8D0249(hit)).toBe(true)
    expect(isR8D0249('nope')).toBe(false)
  })

  it('r8d0249Line 含文字', () => {
    const key = Object.keys(R8D0249)[0]
    expect(r8d0249Line(key)).toContain(r8d0249Of(key)!.text)
  })
})
