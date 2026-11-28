import { describe, it, expect } from 'vitest'
import { R8D0220, r8d0220Of, r8d0220Line, r8d0220Level, isR8D0220, r8d0220Ids } from '../shared/social/npcR8d0220'

describe('NPC 刻苦性', () => {
  it('每人都有刻苦性记录', () => {
    for (const key of Object.keys(R8D0220)) {
      const v = r8d0220Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0220Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0220)[0]
    const v = r8d0220Of(key)!
    v.text = '污染'
    expect(r8d0220Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0220Of(bad)).toBeNull()
      expect(r8d0220Line(bad)).toBe('')
      expect(r8d0220Level(bad)).toBe(0)
      expect(isR8D0220(bad)).toBe(false)
    }
  })

  it('r8d0220Ids 与表键一致', () => {
    expect(r8d0220Ids()).toEqual(Object.keys(R8D0220))
  })

  it('r8d0220Level / isR8D0220 一致', () => {
    for (const key of Object.keys(R8D0220)) expect(r8d0220Level(key)).toBe(r8d0220Of(key)!.level)
    const hit = Object.keys(R8D0220).find((k) => r8d0220Level(k) >= 5)!
    expect(isR8D0220(hit)).toBe(true)
    expect(isR8D0220('nope')).toBe(false)
  })

  it('r8d0220Line 含文字', () => {
    const key = Object.keys(R8D0220)[0]
    expect(r8d0220Line(key)).toContain(r8d0220Of(key)!.text)
  })
})
