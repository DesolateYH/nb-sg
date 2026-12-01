import { describe, it, expect } from 'vitest'
import { R8D2250, r8d2250Of, r8d2250Line, r8d2250Level, isR8D2250, r8d2250Ids } from '../shared/social/npcR8d2250'

describe('NPC 世故态', () => {
  it('每人都有世故态记录', () => {
    for (const key of Object.keys(R8D2250)) {
      const v = r8d2250Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2250Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2250)[0]
    const v = r8d2250Of(key)!
    v.text = '污染'
    expect(r8d2250Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2250Of(bad)).toBeNull()
      expect(r8d2250Line(bad)).toBe('')
      expect(r8d2250Level(bad)).toBe(0)
      expect(isR8D2250(bad)).toBe(false)
    }
  })

  it('r8d2250Ids 与表键一致', () => {
    expect(r8d2250Ids()).toEqual(Object.keys(R8D2250))
  })

  it('r8d2250Level / isR8D2250 一致', () => {
    for (const key of Object.keys(R8D2250)) expect(r8d2250Level(key)).toBe(r8d2250Of(key)!.level)
    const hit = Object.keys(R8D2250).find((k) => r8d2250Level(k) >= 5)!
    expect(isR8D2250(hit)).toBe(true)
    expect(isR8D2250('nope')).toBe(false)
  })

  it('r8d2250Line 含文字', () => {
    const key = Object.keys(R8D2250)[0]
    expect(r8d2250Line(key)).toContain(r8d2250Of(key)!.text)
  })
})
