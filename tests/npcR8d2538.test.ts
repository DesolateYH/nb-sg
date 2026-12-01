import { describe, it, expect } from 'vitest'
import { R8D2538, r8d2538Of, r8d2538Line, r8d2538Level, isR8D2538, r8d2538Ids } from '../shared/social/npcR8d2538'

describe('NPC 和善锐', () => {
  it('每人都有和善锐记录', () => {
    for (const key of Object.keys(R8D2538)) {
      const v = r8d2538Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2538Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2538)[0]
    const v = r8d2538Of(key)!
    v.text = '污染'
    expect(r8d2538Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2538Of(bad)).toBeNull()
      expect(r8d2538Line(bad)).toBe('')
      expect(r8d2538Level(bad)).toBe(0)
      expect(isR8D2538(bad)).toBe(false)
    }
  })

  it('r8d2538Ids 与表键一致', () => {
    expect(r8d2538Ids()).toEqual(Object.keys(R8D2538))
  })

  it('r8d2538Level / isR8D2538 一致', () => {
    for (const key of Object.keys(R8D2538)) expect(r8d2538Level(key)).toBe(r8d2538Of(key)!.level)
    const hit = Object.keys(R8D2538).find((k) => r8d2538Level(k) >= 3)!
    expect(isR8D2538(hit)).toBe(true)
    expect(isR8D2538('nope')).toBe(false)
  })

  it('r8d2538Line 含文字', () => {
    const key = Object.keys(R8D2538)[0]
    expect(r8d2538Line(key)).toContain(r8d2538Of(key)!.text)
  })
})
