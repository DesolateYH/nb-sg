import { describe, it, expect } from 'vitest'
import { R8D2937, r8d2937Of, r8d2937Line, r8d2937Level, isR8D2937, r8d2937Ids } from '../shared/social/npcR8d2937'

describe('NPC 宽容穆', () => {
  it('每人都有宽容穆记录', () => {
    for (const key of Object.keys(R8D2937)) {
      const v = r8d2937Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2937Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2937)[0]
    const v = r8d2937Of(key)!
    v.text = '污染'
    expect(r8d2937Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2937Of(bad)).toBeNull()
      expect(r8d2937Line(bad)).toBe('')
      expect(r8d2937Level(bad)).toBe(0)
      expect(isR8D2937(bad)).toBe(false)
    }
  })

  it('r8d2937Ids 与表键一致', () => {
    expect(r8d2937Ids()).toEqual(Object.keys(R8D2937))
  })

  it('r8d2937Level / isR8D2937 一致', () => {
    for (const key of Object.keys(R8D2937)) expect(r8d2937Level(key)).toBe(r8d2937Of(key)!.level)
    const hit = Object.keys(R8D2937).find((k) => r8d2937Level(k) >= 2)!
    expect(isR8D2937(hit)).toBe(true)
    expect(isR8D2937('nope')).toBe(false)
  })

  it('r8d2937Line 含文字', () => {
    const key = Object.keys(R8D2937)[0]
    expect(r8d2937Line(key)).toContain(r8d2937Of(key)!.text)
  })
})
