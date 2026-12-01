import { describe, it, expect } from 'vitest'
import { R8D2960, r8d2960Of, r8d2960Line, r8d2960Level, isR8D2960, r8d2960Ids } from '../shared/social/npcR8d2960'

describe('NPC 朴实穆', () => {
  it('每人都有朴实穆记录', () => {
    for (const key of Object.keys(R8D2960)) {
      const v = r8d2960Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2960Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2960)[0]
    const v = r8d2960Of(key)!
    v.text = '污染'
    expect(r8d2960Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2960Of(bad)).toBeNull()
      expect(r8d2960Line(bad)).toBe('')
      expect(r8d2960Level(bad)).toBe(0)
      expect(isR8D2960(bad)).toBe(false)
    }
  })

  it('r8d2960Ids 与表键一致', () => {
    expect(r8d2960Ids()).toEqual(Object.keys(R8D2960))
  })

  it('r8d2960Level / isR8D2960 一致', () => {
    for (const key of Object.keys(R8D2960)) expect(r8d2960Level(key)).toBe(r8d2960Of(key)!.level)
    const hit = Object.keys(R8D2960).find((k) => r8d2960Level(k) >= 5)!
    expect(isR8D2960(hit)).toBe(true)
    expect(isR8D2960('nope')).toBe(false)
  })

  it('r8d2960Line 含文字', () => {
    const key = Object.keys(R8D2960)[0]
    expect(r8d2960Line(key)).toContain(r8d2960Of(key)!.text)
  })
})
