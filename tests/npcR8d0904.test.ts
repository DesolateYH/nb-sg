import { describe, it, expect } from 'vitest'
import { R8D0904, r8d0904Of, r8d0904Line, r8d0904Level, isR8D0904, r8d0904Ids } from '../shared/social/npcR8d0904'

describe('NPC 伶俐锋', () => {
  it('每人都有伶俐锋记录', () => {
    for (const key of Object.keys(R8D0904)) {
      const v = r8d0904Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0904Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0904)[0]
    const v = r8d0904Of(key)!
    v.text = '污染'
    expect(r8d0904Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0904Of(bad)).toBeNull()
      expect(r8d0904Line(bad)).toBe('')
      expect(r8d0904Level(bad)).toBe(0)
      expect(isR8D0904(bad)).toBe(false)
    }
  })

  it('r8d0904Ids 与表键一致', () => {
    expect(r8d0904Ids()).toEqual(Object.keys(R8D0904))
  })

  it('r8d0904Level / isR8D0904 一致', () => {
    for (const key of Object.keys(R8D0904)) expect(r8d0904Level(key)).toBe(r8d0904Of(key)!.level)
    const hit = Object.keys(R8D0904).find((k) => r8d0904Level(k) >= 4)!
    expect(isR8D0904(hit)).toBe(true)
    expect(isR8D0904('nope')).toBe(false)
  })

  it('r8d0904Line 含文字', () => {
    const key = Object.keys(R8D0904)[0]
    expect(r8d0904Line(key)).toContain(r8d0904Of(key)!.text)
  })
})
