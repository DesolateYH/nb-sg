import { describe, it, expect } from 'vitest'
import { R8D2098, r8d2098Of, r8d2098Line, r8d2098Level, isR8D2098, r8d2098Ids } from '../shared/social/npcR8d2098'

describe('NPC 毅力风', () => {
  it('每人都有毅力风记录', () => {
    for (const key of Object.keys(R8D2098)) {
      const v = r8d2098Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2098Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2098)[0]
    const v = r8d2098Of(key)!
    v.text = '污染'
    expect(r8d2098Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2098Of(bad)).toBeNull()
      expect(r8d2098Line(bad)).toBe('')
      expect(r8d2098Level(bad)).toBe(0)
      expect(isR8D2098(bad)).toBe(false)
    }
  })

  it('r8d2098Ids 与表键一致', () => {
    expect(r8d2098Ids()).toEqual(Object.keys(R8D2098))
  })

  it('r8d2098Level / isR8D2098 一致', () => {
    for (const key of Object.keys(R8D2098)) expect(r8d2098Level(key)).toBe(r8d2098Of(key)!.level)
    const hit = Object.keys(R8D2098).find((k) => r8d2098Level(k) >= 3)!
    expect(isR8D2098(hit)).toBe(true)
    expect(isR8D2098('nope')).toBe(false)
  })

  it('r8d2098Line 含文字', () => {
    const key = Object.keys(R8D2098)[0]
    expect(r8d2098Line(key)).toContain(r8d2098Of(key)!.text)
  })
})
