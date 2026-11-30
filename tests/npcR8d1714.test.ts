import { describe, it, expect } from 'vitest'
import { R8D1714, r8d1714Of, r8d1714Line, r8d1714Level, isR8D1714, r8d1714Ids } from '../shared/social/npcR8d1714'

describe('NPC 决绝品', () => {
  it('每人都有决绝品记录', () => {
    for (const key of Object.keys(R8D1714)) {
      const v = r8d1714Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1714Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1714)[0]
    const v = r8d1714Of(key)!
    v.text = '污染'
    expect(r8d1714Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1714Of(bad)).toBeNull()
      expect(r8d1714Line(bad)).toBe('')
      expect(r8d1714Level(bad)).toBe(0)
      expect(isR8D1714(bad)).toBe(false)
    }
  })

  it('r8d1714Ids 与表键一致', () => {
    expect(r8d1714Ids()).toEqual(Object.keys(R8D1714))
  })

  it('r8d1714Level / isR8D1714 一致', () => {
    for (const key of Object.keys(R8D1714)) expect(r8d1714Level(key)).toBe(r8d1714Of(key)!.level)
    const hit = Object.keys(R8D1714).find((k) => r8d1714Level(k) >= 4)!
    expect(isR8D1714(hit)).toBe(true)
    expect(isR8D1714('nope')).toBe(false)
  })

  it('r8d1714Line 含文字', () => {
    const key = Object.keys(R8D1714)[0]
    expect(r8d1714Line(key)).toContain(r8d1714Of(key)!.text)
  })
})
