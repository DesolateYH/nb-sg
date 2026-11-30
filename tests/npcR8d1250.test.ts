import { describe, it, expect } from 'vitest'
import { R8D1250, r8d1250Of, r8d1250Line, r8d1250Level, isR8D1250, r8d1250Ids } from '../shared/social/npcR8d1250'

describe('NPC 世故意', () => {
  it('每人都有世故意记录', () => {
    for (const key of Object.keys(R8D1250)) {
      const v = r8d1250Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1250Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1250)[0]
    const v = r8d1250Of(key)!
    v.text = '污染'
    expect(r8d1250Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1250Of(bad)).toBeNull()
      expect(r8d1250Line(bad)).toBe('')
      expect(r8d1250Level(bad)).toBe(0)
      expect(isR8D1250(bad)).toBe(false)
    }
  })

  it('r8d1250Ids 与表键一致', () => {
    expect(r8d1250Ids()).toEqual(Object.keys(R8D1250))
  })

  it('r8d1250Level / isR8D1250 一致', () => {
    for (const key of Object.keys(R8D1250)) expect(r8d1250Level(key)).toBe(r8d1250Of(key)!.level)
    const hit = Object.keys(R8D1250).find((k) => r8d1250Level(k) >= 5)!
    expect(isR8D1250(hit)).toBe(true)
    expect(isR8D1250('nope')).toBe(false)
  })

  it('r8d1250Line 含文字', () => {
    const key = Object.keys(R8D1250)[0]
    expect(r8d1250Line(key)).toContain(r8d1250Of(key)!.text)
  })
})
