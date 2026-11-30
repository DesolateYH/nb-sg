import { describe, it, expect } from 'vitest'
import { R8D1749, r8d1749Of, r8d1749Line, r8d1749Level, isR8D1749, r8d1749Ids } from '../shared/social/npcR8d1749'

describe('NPC 圆滑品', () => {
  it('每人都有圆滑品记录', () => {
    for (const key of Object.keys(R8D1749)) {
      const v = r8d1749Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1749Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1749)[0]
    const v = r8d1749Of(key)!
    v.text = '污染'
    expect(r8d1749Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1749Of(bad)).toBeNull()
      expect(r8d1749Line(bad)).toBe('')
      expect(r8d1749Level(bad)).toBe(0)
      expect(isR8D1749(bad)).toBe(false)
    }
  })

  it('r8d1749Ids 与表键一致', () => {
    expect(r8d1749Ids()).toEqual(Object.keys(R8D1749))
  })

  it('r8d1749Level / isR8D1749 一致', () => {
    for (const key of Object.keys(R8D1749)) expect(r8d1749Level(key)).toBe(r8d1749Of(key)!.level)
    const hit = Object.keys(R8D1749).find((k) => r8d1749Level(k) >= 4)!
    expect(isR8D1749(hit)).toBe(true)
    expect(isR8D1749('nope')).toBe(false)
  })

  it('r8d1749Line 含文字', () => {
    const key = Object.keys(R8D1749)[0]
    expect(r8d1749Line(key)).toContain(r8d1749Of(key)!.text)
  })
})
