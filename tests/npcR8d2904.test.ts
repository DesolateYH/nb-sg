import { describe, it, expect } from 'vitest'
import { R8D2904, r8d2904Of, r8d2904Line, r8d2904Level, isR8D2904, r8d2904Ids } from '../shared/social/npcR8d2904'

describe('NPC 伶俐穆', () => {
  it('每人都有伶俐穆记录', () => {
    for (const key of Object.keys(R8D2904)) {
      const v = r8d2904Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2904Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2904)[0]
    const v = r8d2904Of(key)!
    v.text = '污染'
    expect(r8d2904Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2904Of(bad)).toBeNull()
      expect(r8d2904Line(bad)).toBe('')
      expect(r8d2904Level(bad)).toBe(0)
      expect(isR8D2904(bad)).toBe(false)
    }
  })

  it('r8d2904Ids 与表键一致', () => {
    expect(r8d2904Ids()).toEqual(Object.keys(R8D2904))
  })

  it('r8d2904Level / isR8D2904 一致', () => {
    for (const key of Object.keys(R8D2904)) expect(r8d2904Level(key)).toBe(r8d2904Of(key)!.level)
    const hit = Object.keys(R8D2904).find((k) => r8d2904Level(k) >= 4)!
    expect(isR8D2904(hit)).toBe(true)
    expect(isR8D2904('nope')).toBe(false)
  })

  it('r8d2904Line 含文字', () => {
    const key = Object.keys(R8D2904)[0]
    expect(r8d2904Line(key)).toContain(r8d2904Of(key)!.text)
  })
})
