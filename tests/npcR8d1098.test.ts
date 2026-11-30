import { describe, it, expect } from 'vitest'
import { R8D1098, r8d1098Of, r8d1098Line, r8d1098Level, isR8D1098, r8d1098Ids } from '../shared/social/npcR8d1098'

describe('NPC 毅力志', () => {
  it('每人都有毅力志记录', () => {
    for (const key of Object.keys(R8D1098)) {
      const v = r8d1098Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1098Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1098)[0]
    const v = r8d1098Of(key)!
    v.text = '污染'
    expect(r8d1098Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1098Of(bad)).toBeNull()
      expect(r8d1098Line(bad)).toBe('')
      expect(r8d1098Level(bad)).toBe(0)
      expect(isR8D1098(bad)).toBe(false)
    }
  })

  it('r8d1098Ids 与表键一致', () => {
    expect(r8d1098Ids()).toEqual(Object.keys(R8D1098))
  })

  it('r8d1098Level / isR8D1098 一致', () => {
    for (const key of Object.keys(R8D1098)) expect(r8d1098Level(key)).toBe(r8d1098Of(key)!.level)
    const hit = Object.keys(R8D1098).find((k) => r8d1098Level(k) >= 3)!
    expect(isR8D1098(hit)).toBe(true)
    expect(isR8D1098('nope')).toBe(false)
  })

  it('r8d1098Line 含文字', () => {
    const key = Object.keys(R8D1098)[0]
    expect(r8d1098Line(key)).toContain(r8d1098Of(key)!.text)
  })
})
