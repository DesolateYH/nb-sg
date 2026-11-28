import { describe, it, expect } from 'vitest'
import { R8D0250, r8d0250Of, r8d0250Line, r8d0250Level, isR8D0250, r8d0250Ids } from '../shared/social/npcR8d0250'

describe('NPC 世故性', () => {
  it('每人都有世故性记录', () => {
    for (const key of Object.keys(R8D0250)) {
      const v = r8d0250Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0250Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0250)[0]
    const v = r8d0250Of(key)!
    v.text = '污染'
    expect(r8d0250Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0250Of(bad)).toBeNull()
      expect(r8d0250Line(bad)).toBe('')
      expect(r8d0250Level(bad)).toBe(0)
      expect(isR8D0250(bad)).toBe(false)
    }
  })

  it('r8d0250Ids 与表键一致', () => {
    expect(r8d0250Ids()).toEqual(Object.keys(R8D0250))
  })

  it('r8d0250Level / isR8D0250 一致', () => {
    for (const key of Object.keys(R8D0250)) expect(r8d0250Level(key)).toBe(r8d0250Of(key)!.level)
    const hit = Object.keys(R8D0250).find((k) => r8d0250Level(k) >= 5)!
    expect(isR8D0250(hit)).toBe(true)
    expect(isR8D0250('nope')).toBe(false)
  })

  it('r8d0250Line 含文字', () => {
    const key = Object.keys(R8D0250)[0]
    expect(r8d0250Line(key)).toContain(r8d0250Of(key)!.text)
  })
})
