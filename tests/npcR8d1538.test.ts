import { describe, it, expect } from 'vitest'
import { R8D1538, r8d1538Of, r8d1538Line, r8d1538Level, isR8D1538, r8d1538Ids } from '../shared/social/npcR8d1538'

describe('NPC 和善见', () => {
  it('每人都有和善见记录', () => {
    for (const key of Object.keys(R8D1538)) {
      const v = r8d1538Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1538Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1538)[0]
    const v = r8d1538Of(key)!
    v.text = '污染'
    expect(r8d1538Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1538Of(bad)).toBeNull()
      expect(r8d1538Line(bad)).toBe('')
      expect(r8d1538Level(bad)).toBe(0)
      expect(isR8D1538(bad)).toBe(false)
    }
  })

  it('r8d1538Ids 与表键一致', () => {
    expect(r8d1538Ids()).toEqual(Object.keys(R8D1538))
  })

  it('r8d1538Level / isR8D1538 一致', () => {
    for (const key of Object.keys(R8D1538)) expect(r8d1538Level(key)).toBe(r8d1538Of(key)!.level)
    const hit = Object.keys(R8D1538).find((k) => r8d1538Level(k) >= 3)!
    expect(isR8D1538(hit)).toBe(true)
    expect(isR8D1538('nope')).toBe(false)
  })

  it('r8d1538Line 含文字', () => {
    const key = Object.keys(R8D1538)[0]
    expect(r8d1538Line(key)).toContain(r8d1538Of(key)!.text)
  })
})
