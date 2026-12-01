import { describe, it, expect } from 'vitest'
import { R8D2560, r8d2560Of, r8d2560Line, r8d2560Level, isR8D2560, r8d2560Ids } from '../shared/social/npcR8d2560'

describe('NPC 朴实锐', () => {
  it('每人都有朴实锐记录', () => {
    for (const key of Object.keys(R8D2560)) {
      const v = r8d2560Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2560Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2560)[0]
    const v = r8d2560Of(key)!
    v.text = '污染'
    expect(r8d2560Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2560Of(bad)).toBeNull()
      expect(r8d2560Line(bad)).toBe('')
      expect(r8d2560Level(bad)).toBe(0)
      expect(isR8D2560(bad)).toBe(false)
    }
  })

  it('r8d2560Ids 与表键一致', () => {
    expect(r8d2560Ids()).toEqual(Object.keys(R8D2560))
  })

  it('r8d2560Level / isR8D2560 一致', () => {
    for (const key of Object.keys(R8D2560)) expect(r8d2560Level(key)).toBe(r8d2560Of(key)!.level)
    const hit = Object.keys(R8D2560).find((k) => r8d2560Level(k) >= 5)!
    expect(isR8D2560(hit)).toBe(true)
    expect(isR8D2560('nope')).toBe(false)
  })

  it('r8d2560Line 含文字', () => {
    const key = Object.keys(R8D2560)[0]
    expect(r8d2560Line(key)).toContain(r8d2560Of(key)!.text)
  })
})
