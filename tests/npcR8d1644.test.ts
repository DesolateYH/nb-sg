import { describe, it, expect } from 'vitest'
import { R8D1644, r8d1644Of, r8d1644Line, r8d1644Level, isR8D1644, r8d1644Ids } from '../shared/social/npcR8d1644'

describe('NPC 小心识', () => {
  it('每人都有小心识记录', () => {
    for (const key of Object.keys(R8D1644)) {
      const v = r8d1644Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1644Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1644)[0]
    const v = r8d1644Of(key)!
    v.text = '污染'
    expect(r8d1644Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1644Of(bad)).toBeNull()
      expect(r8d1644Line(bad)).toBe('')
      expect(r8d1644Level(bad)).toBe(0)
      expect(isR8D1644(bad)).toBe(false)
    }
  })

  it('r8d1644Ids 与表键一致', () => {
    expect(r8d1644Ids()).toEqual(Object.keys(R8D1644))
  })

  it('r8d1644Level / isR8D1644 一致', () => {
    for (const key of Object.keys(R8D1644)) expect(r8d1644Level(key)).toBe(r8d1644Of(key)!.level)
    const hit = Object.keys(R8D1644).find((k) => r8d1644Level(k) >= 4)!
    expect(isR8D1644(hit)).toBe(true)
    expect(isR8D1644('nope')).toBe(false)
  })

  it('r8d1644Line 含文字', () => {
    const key = Object.keys(R8D1644)[0]
    expect(r8d1644Line(key)).toContain(r8d1644Of(key)!.text)
  })
})
