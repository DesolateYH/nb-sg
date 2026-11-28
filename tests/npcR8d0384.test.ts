import { describe, it, expect } from 'vitest'
import { R8D0384, r8d0384Of, r8d0384Line, r8d0384Level, isR8D0384, r8d0384Ids } from '../shared/social/npcR8d0384'

describe('NPC 朴素心', () => {
  it('每人都有朴素心记录', () => {
    for (const key of Object.keys(R8D0384)) {
      const v = r8d0384Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0384Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0384)[0]
    const v = r8d0384Of(key)!
    v.text = '污染'
    expect(r8d0384Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0384Of(bad)).toBeNull()
      expect(r8d0384Line(bad)).toBe('')
      expect(r8d0384Level(bad)).toBe(0)
      expect(isR8D0384(bad)).toBe(false)
    }
  })

  it('r8d0384Ids 与表键一致', () => {
    expect(r8d0384Ids()).toEqual(Object.keys(R8D0384))
  })

  it('r8d0384Level / isR8D0384 一致', () => {
    for (const key of Object.keys(R8D0384)) expect(r8d0384Level(key)).toBe(r8d0384Of(key)!.level)
    const hit = Object.keys(R8D0384).find((k) => r8d0384Level(k) >= 4)!
    expect(isR8D0384(hit)).toBe(true)
    expect(isR8D0384('nope')).toBe(false)
  })

  it('r8d0384Line 含文字', () => {
    const key = Object.keys(R8D0384)[0]
    expect(r8d0384Line(key)).toContain(r8d0384Of(key)!.text)
  })
})
