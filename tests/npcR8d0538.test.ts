import { describe, it, expect } from 'vitest'
import { R8D0538, r8d0538Of, r8d0538Line, r8d0538Level, isR8D0538, r8d0538Ids } from '../shared/social/npcR8d0538'

describe('NPC 和善神', () => {
  it('每人都有和善神记录', () => {
    for (const key of Object.keys(R8D0538)) {
      const v = r8d0538Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0538Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0538)[0]
    const v = r8d0538Of(key)!
    v.text = '污染'
    expect(r8d0538Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0538Of(bad)).toBeNull()
      expect(r8d0538Line(bad)).toBe('')
      expect(r8d0538Level(bad)).toBe(0)
      expect(isR8D0538(bad)).toBe(false)
    }
  })

  it('r8d0538Ids 与表键一致', () => {
    expect(r8d0538Ids()).toEqual(Object.keys(R8D0538))
  })

  it('r8d0538Level / isR8D0538 一致', () => {
    for (const key of Object.keys(R8D0538)) expect(r8d0538Level(key)).toBe(r8d0538Of(key)!.level)
    const hit = Object.keys(R8D0538).find((k) => r8d0538Level(k) >= 3)!
    expect(isR8D0538(hit)).toBe(true)
    expect(isR8D0538('nope')).toBe(false)
  })

  it('r8d0538Line 含文字', () => {
    const key = Object.keys(R8D0538)[0]
    expect(r8d0538Line(key)).toContain(r8d0538Of(key)!.text)
  })
})
