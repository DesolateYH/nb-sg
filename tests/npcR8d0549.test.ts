import { describe, it, expect } from 'vitest'
import { R8D0549, r8d0549Of, r8d0549Line, r8d0549Level, isR8D0549, r8d0549Ids } from '../shared/social/npcR8d0549'

describe('NPC 圆滑神', () => {
  it('每人都有圆滑神记录', () => {
    for (const key of Object.keys(R8D0549)) {
      const v = r8d0549Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0549Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0549)[0]
    const v = r8d0549Of(key)!
    v.text = '污染'
    expect(r8d0549Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0549Of(bad)).toBeNull()
      expect(r8d0549Line(bad)).toBe('')
      expect(r8d0549Level(bad)).toBe(0)
      expect(isR8D0549(bad)).toBe(false)
    }
  })

  it('r8d0549Ids 与表键一致', () => {
    expect(r8d0549Ids()).toEqual(Object.keys(R8D0549))
  })

  it('r8d0549Level / isR8D0549 一致', () => {
    for (const key of Object.keys(R8D0549)) expect(r8d0549Level(key)).toBe(r8d0549Of(key)!.level)
    const hit = Object.keys(R8D0549).find((k) => r8d0549Level(k) >= 4)!
    expect(isR8D0549(hit)).toBe(true)
    expect(isR8D0549('nope')).toBe(false)
  })

  it('r8d0549Line 含文字', () => {
    const key = Object.keys(R8D0549)[0]
    expect(r8d0549Line(key)).toContain(r8d0549Of(key)!.text)
  })
})
