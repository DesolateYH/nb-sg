import { describe, it, expect } from 'vitest'
import { R8D0883, r8d0883Of, r8d0883Line, r8d0883Level, isR8D0883, r8d0883Ids } from '../shared/social/npcR8d0883'

describe('NPC 勤俭胆', () => {
  it('每人都有勤俭胆记录', () => {
    for (const key of Object.keys(R8D0883)) {
      const v = r8d0883Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0883Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0883)[0]
    const v = r8d0883Of(key)!
    v.text = '污染'
    expect(r8d0883Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0883Of(bad)).toBeNull()
      expect(r8d0883Line(bad)).toBe('')
      expect(r8d0883Level(bad)).toBe(0)
      expect(isR8D0883(bad)).toBe(false)
    }
  })

  it('r8d0883Ids 与表键一致', () => {
    expect(r8d0883Ids()).toEqual(Object.keys(R8D0883))
  })

  it('r8d0883Level / isR8D0883 一致', () => {
    for (const key of Object.keys(R8D0883)) expect(r8d0883Level(key)).toBe(r8d0883Of(key)!.level)
    const hit = Object.keys(R8D0883).find((k) => r8d0883Level(k) >= 3)!
    expect(isR8D0883(hit)).toBe(true)
    expect(isR8D0883('nope')).toBe(false)
  })

  it('r8d0883Line 含文字', () => {
    const key = Object.keys(R8D0883)[0]
    expect(r8d0883Line(key)).toContain(r8d0883Of(key)!.text)
  })
})
