import { describe, it, expect } from 'vitest'
import { R8D1549, r8d1549Of, r8d1549Line, r8d1549Level, isR8D1549, r8d1549Ids } from '../shared/social/npcR8d1549'

describe('NPC 圆滑见', () => {
  it('每人都有圆滑见记录', () => {
    for (const key of Object.keys(R8D1549)) {
      const v = r8d1549Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1549Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1549)[0]
    const v = r8d1549Of(key)!
    v.text = '污染'
    expect(r8d1549Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1549Of(bad)).toBeNull()
      expect(r8d1549Line(bad)).toBe('')
      expect(r8d1549Level(bad)).toBe(0)
      expect(isR8D1549(bad)).toBe(false)
    }
  })

  it('r8d1549Ids 与表键一致', () => {
    expect(r8d1549Ids()).toEqual(Object.keys(R8D1549))
  })

  it('r8d1549Level / isR8D1549 一致', () => {
    for (const key of Object.keys(R8D1549)) expect(r8d1549Level(key)).toBe(r8d1549Of(key)!.level)
    const hit = Object.keys(R8D1549).find((k) => r8d1549Level(k) >= 4)!
    expect(isR8D1549(hit)).toBe(true)
    expect(isR8D1549('nope')).toBe(false)
  })

  it('r8d1549Line 含文字', () => {
    const key = Object.keys(R8D1549)[0]
    expect(r8d1549Line(key)).toContain(r8d1549Of(key)!.text)
  })
})
