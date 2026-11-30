import { describe, it, expect } from 'vitest'
import { R8D1602, r8d1602Of, r8d1602Line, r8d1602Level, isR8D1602, r8d1602Ids } from '../shared/social/npcR8d1602'

describe('NPC 睿智识', () => {
  it('每人都有睿智识记录', () => {
    for (const key of Object.keys(R8D1602)) {
      const v = r8d1602Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1602Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1602)[0]
    const v = r8d1602Of(key)!
    v.text = '污染'
    expect(r8d1602Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1602Of(bad)).toBeNull()
      expect(r8d1602Line(bad)).toBe('')
      expect(r8d1602Level(bad)).toBe(0)
      expect(isR8D1602(bad)).toBe(false)
    }
  })

  it('r8d1602Ids 与表键一致', () => {
    expect(r8d1602Ids()).toEqual(Object.keys(R8D1602))
  })

  it('r8d1602Level / isR8D1602 一致', () => {
    for (const key of Object.keys(R8D1602)) expect(r8d1602Level(key)).toBe(r8d1602Of(key)!.level)
    const hit = Object.keys(R8D1602).find((k) => r8d1602Level(k) >= 2)!
    expect(isR8D1602(hit)).toBe(true)
    expect(isR8D1602('nope')).toBe(false)
  })

  it('r8d1602Line 含文字', () => {
    const key = Object.keys(R8D1602)[0]
    expect(r8d1602Line(key)).toContain(r8d1602Of(key)!.text)
  })
})
