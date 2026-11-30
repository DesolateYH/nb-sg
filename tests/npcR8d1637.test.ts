import { describe, it, expect } from 'vitest'
import { R8D1637, r8d1637Of, r8d1637Line, r8d1637Level, isR8D1637, r8d1637Ids } from '../shared/social/npcR8d1637'

describe('NPC 宽容识', () => {
  it('每人都有宽容识记录', () => {
    for (const key of Object.keys(R8D1637)) {
      const v = r8d1637Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1637Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1637)[0]
    const v = r8d1637Of(key)!
    v.text = '污染'
    expect(r8d1637Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1637Of(bad)).toBeNull()
      expect(r8d1637Line(bad)).toBe('')
      expect(r8d1637Level(bad)).toBe(0)
      expect(isR8D1637(bad)).toBe(false)
    }
  })

  it('r8d1637Ids 与表键一致', () => {
    expect(r8d1637Ids()).toEqual(Object.keys(R8D1637))
  })

  it('r8d1637Level / isR8D1637 一致', () => {
    for (const key of Object.keys(R8D1637)) expect(r8d1637Level(key)).toBe(r8d1637Of(key)!.level)
    const hit = Object.keys(R8D1637).find((k) => r8d1637Level(k) >= 2)!
    expect(isR8D1637(hit)).toBe(true)
    expect(isR8D1637('nope')).toBe(false)
  })

  it('r8d1637Line 含文字', () => {
    const key = Object.keys(R8D1637)[0]
    expect(r8d1637Line(key)).toContain(r8d1637Of(key)!.text)
  })
})
