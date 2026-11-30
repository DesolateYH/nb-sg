import { describe, it, expect } from 'vitest'
import { R8D1416, r8d1416Of, r8d1416Line, r8d1416Level, isR8D1416, r8d1416Ids } from '../shared/social/npcR8d1416'

describe('NPC 倔强思', () => {
  it('每人都有倔强思记录', () => {
    for (const key of Object.keys(R8D1416)) {
      const v = r8d1416Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1416Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1416)[0]
    const v = r8d1416Of(key)!
    v.text = '污染'
    expect(r8d1416Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1416Of(bad)).toBeNull()
      expect(r8d1416Line(bad)).toBe('')
      expect(r8d1416Level(bad)).toBe(0)
      expect(isR8D1416(bad)).toBe(false)
    }
  })

  it('r8d1416Ids 与表键一致', () => {
    expect(r8d1416Ids()).toEqual(Object.keys(R8D1416))
  })

  it('r8d1416Level / isR8D1416 一致', () => {
    for (const key of Object.keys(R8D1416)) expect(r8d1416Level(key)).toBe(r8d1416Of(key)!.level)
    const hit = Object.keys(R8D1416).find((k) => r8d1416Level(k) >= 1)!
    expect(isR8D1416(hit)).toBe(true)
    expect(isR8D1416('nope')).toBe(false)
  })

  it('r8d1416Line 含文字', () => {
    const key = Object.keys(R8D1416)[0]
    expect(r8d1416Line(key)).toContain(r8d1416Of(key)!.text)
  })
})
