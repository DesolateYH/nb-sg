import { describe, it, expect } from 'vitest'
import { R8D2307, r8d2307Of, r8d2307Line, r8d2307Level, isR8D2307, r8d2307Ids } from '../shared/social/npcR8d2307'

describe('NPC 坚毅魂', () => {
  it('每人都有坚毅魂记录', () => {
    for (const key of Object.keys(R8D2307)) {
      const v = r8d2307Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2307Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2307)[0]
    const v = r8d2307Of(key)!
    v.text = '污染'
    expect(r8d2307Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2307Of(bad)).toBeNull()
      expect(r8d2307Line(bad)).toBe('')
      expect(r8d2307Level(bad)).toBe(0)
      expect(isR8D2307(bad)).toBe(false)
    }
  })

  it('r8d2307Ids 与表键一致', () => {
    expect(r8d2307Ids()).toEqual(Object.keys(R8D2307))
  })

  it('r8d2307Level / isR8D2307 一致', () => {
    for (const key of Object.keys(R8D2307)) expect(r8d2307Level(key)).toBe(r8d2307Of(key)!.level)
    const hit = Object.keys(R8D2307).find((k) => r8d2307Level(k) >= 2)!
    expect(isR8D2307(hit)).toBe(true)
    expect(isR8D2307('nope')).toBe(false)
  })

  it('r8d2307Line 含文字', () => {
    const key = Object.keys(R8D2307)[0]
    expect(r8d2307Line(key)).toContain(r8d2307Of(key)!.text)
  })
})
