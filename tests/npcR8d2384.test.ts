import { describe, it, expect } from 'vitest'
import { R8D2384, r8d2384Of, r8d2384Line, r8d2384Level, isR8D2384, r8d2384Ids } from '../shared/social/npcR8d2384'

describe('NPC 朴素魂', () => {
  it('每人都有朴素魂记录', () => {
    for (const key of Object.keys(R8D2384)) {
      const v = r8d2384Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2384Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2384)[0]
    const v = r8d2384Of(key)!
    v.text = '污染'
    expect(r8d2384Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2384Of(bad)).toBeNull()
      expect(r8d2384Line(bad)).toBe('')
      expect(r8d2384Level(bad)).toBe(0)
      expect(isR8D2384(bad)).toBe(false)
    }
  })

  it('r8d2384Ids 与表键一致', () => {
    expect(r8d2384Ids()).toEqual(Object.keys(R8D2384))
  })

  it('r8d2384Level / isR8D2384 一致', () => {
    for (const key of Object.keys(R8D2384)) expect(r8d2384Level(key)).toBe(r8d2384Of(key)!.level)
    const hit = Object.keys(R8D2384).find((k) => r8d2384Level(k) >= 4)!
    expect(isR8D2384(hit)).toBe(true)
    expect(isR8D2384('nope')).toBe(false)
  })

  it('r8d2384Line 含文字', () => {
    const key = Object.keys(R8D2384)[0]
    expect(r8d2384Line(key)).toContain(r8d2384Of(key)!.text)
  })
})
