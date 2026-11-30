import { describe, it, expect } from 'vitest'
import { R8D1488, r8d1488Of, r8d1488Line, r8d1488Level, isR8D1488, r8d1488Ids } from '../shared/social/npcR8d1488'

describe('NPC 清白思', () => {
  it('每人都有清白思记录', () => {
    for (const key of Object.keys(R8D1488)) {
      const v = r8d1488Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1488Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1488)[0]
    const v = r8d1488Of(key)!
    v.text = '污染'
    expect(r8d1488Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1488Of(bad)).toBeNull()
      expect(r8d1488Line(bad)).toBe('')
      expect(r8d1488Level(bad)).toBe(0)
      expect(isR8D1488(bad)).toBe(false)
    }
  })

  it('r8d1488Ids 与表键一致', () => {
    expect(r8d1488Ids()).toEqual(Object.keys(R8D1488))
  })

  it('r8d1488Level / isR8D1488 一致', () => {
    for (const key of Object.keys(R8D1488)) expect(r8d1488Level(key)).toBe(r8d1488Of(key)!.level)
    const hit = Object.keys(R8D1488).find((k) => r8d1488Level(k) >= 3)!
    expect(isR8D1488(hit)).toBe(true)
    expect(isR8D1488('nope')).toBe(false)
  })

  it('r8d1488Line 含文字', () => {
    const key = Object.keys(R8D1488)[0]
    expect(r8d1488Line(key)).toContain(r8d1488Of(key)!.text)
  })
})
