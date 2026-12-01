import { describe, it, expect } from 'vitest'
import { R8D2549, r8d2549Of, r8d2549Line, r8d2549Level, isR8D2549, r8d2549Ids } from '../shared/social/npcR8d2549'

describe('NPC 圆滑锐', () => {
  it('每人都有圆滑锐记录', () => {
    for (const key of Object.keys(R8D2549)) {
      const v = r8d2549Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2549Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2549)[0]
    const v = r8d2549Of(key)!
    v.text = '污染'
    expect(r8d2549Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2549Of(bad)).toBeNull()
      expect(r8d2549Line(bad)).toBe('')
      expect(r8d2549Level(bad)).toBe(0)
      expect(isR8D2549(bad)).toBe(false)
    }
  })

  it('r8d2549Ids 与表键一致', () => {
    expect(r8d2549Ids()).toEqual(Object.keys(R8D2549))
  })

  it('r8d2549Level / isR8D2549 一致', () => {
    for (const key of Object.keys(R8D2549)) expect(r8d2549Level(key)).toBe(r8d2549Of(key)!.level)
    const hit = Object.keys(R8D2549).find((k) => r8d2549Level(k) >= 4)!
    expect(isR8D2549(hit)).toBe(true)
    expect(isR8D2549('nope')).toBe(false)
  })

  it('r8d2549Line 含文字', () => {
    const key = Object.keys(R8D2549)[0]
    expect(r8d2549Line(key)).toContain(r8d2549Of(key)!.text)
  })
})
