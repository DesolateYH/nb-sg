import { describe, it, expect } from 'vitest'
import { R8D0098, r8d0098Of, r8d0098Line, r8d0098Level, isR8D0098, r8d0098Ids } from '../shared/social/npcR8d0098'

describe('NPC 毅力度', () => {
  it('每人都有毅力度记录', () => {
    for (const key of Object.keys(R8D0098)) {
      const v = r8d0098Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0098Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0098)[0]
    const v = r8d0098Of(key)!
    v.text = '污染'
    expect(r8d0098Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0098Of(bad)).toBeNull()
      expect(r8d0098Line(bad)).toBe('')
      expect(r8d0098Level(bad)).toBe(0)
      expect(isR8D0098(bad)).toBe(false)
    }
  })

  it('r8d0098Ids 与表键一致', () => {
    expect(r8d0098Ids()).toEqual(Object.keys(R8D0098))
  })

  it('r8d0098Level / isR8D0098 一致', () => {
    for (const key of Object.keys(R8D0098)) expect(r8d0098Level(key)).toBe(r8d0098Of(key)!.level)
    const hit = Object.keys(R8D0098).find((k) => r8d0098Level(k) >= 3)!
    expect(isR8D0098(hit)).toBe(true)
    expect(isR8D0098('nope')).toBe(false)
  })

  it('r8d0098Line 含文字', () => {
    const key = Object.keys(R8D0098)[0]
    expect(r8d0098Line(key)).toContain(r8d0098Of(key)!.text)
  })
})
