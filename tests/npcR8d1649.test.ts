import { describe, it, expect } from 'vitest'
import { R8D1649, r8d1649Of, r8d1649Line, r8d1649Level, isR8D1649, r8d1649Ids } from '../shared/social/npcR8d1649'

describe('NPC 圆滑识', () => {
  it('每人都有圆滑识记录', () => {
    for (const key of Object.keys(R8D1649)) {
      const v = r8d1649Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1649Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1649)[0]
    const v = r8d1649Of(key)!
    v.text = '污染'
    expect(r8d1649Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1649Of(bad)).toBeNull()
      expect(r8d1649Line(bad)).toBe('')
      expect(r8d1649Level(bad)).toBe(0)
      expect(isR8D1649(bad)).toBe(false)
    }
  })

  it('r8d1649Ids 与表键一致', () => {
    expect(r8d1649Ids()).toEqual(Object.keys(R8D1649))
  })

  it('r8d1649Level / isR8D1649 一致', () => {
    for (const key of Object.keys(R8D1649)) expect(r8d1649Level(key)).toBe(r8d1649Of(key)!.level)
    const hit = Object.keys(R8D1649).find((k) => r8d1649Level(k) >= 4)!
    expect(isR8D1649(hit)).toBe(true)
    expect(isR8D1649('nope')).toBe(false)
  })

  it('r8d1649Line 含文字', () => {
    const key = Object.keys(R8D1649)[0]
    expect(r8d1649Line(key)).toContain(r8d1649Of(key)!.text)
  })
})
