import { describe, it, expect } from 'vitest'
import { R8D0307, r8d0307Of, r8d0307Line, r8d0307Level, isR8D0307, r8d0307Ids } from '../shared/social/npcR8d0307'

describe('NPC 坚毅心', () => {
  it('每人都有坚毅心记录', () => {
    for (const key of Object.keys(R8D0307)) {
      const v = r8d0307Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0307Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0307)[0]
    const v = r8d0307Of(key)!
    v.text = '污染'
    expect(r8d0307Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0307Of(bad)).toBeNull()
      expect(r8d0307Line(bad)).toBe('')
      expect(r8d0307Level(bad)).toBe(0)
      expect(isR8D0307(bad)).toBe(false)
    }
  })

  it('r8d0307Ids 与表键一致', () => {
    expect(r8d0307Ids()).toEqual(Object.keys(R8D0307))
  })

  it('r8d0307Level / isR8D0307 一致', () => {
    for (const key of Object.keys(R8D0307)) expect(r8d0307Level(key)).toBe(r8d0307Of(key)!.level)
    const hit = Object.keys(R8D0307).find((k) => r8d0307Level(k) >= 2)!
    expect(isR8D0307(hit)).toBe(true)
    expect(isR8D0307('nope')).toBe(false)
  })

  it('r8d0307Line 含文字', () => {
    const key = Object.keys(R8D0307)[0]
    expect(r8d0307Line(key)).toContain(r8d0307Of(key)!.text)
  })
})
