import { describe, it, expect } from 'vitest'
import { R8D0740, r8d0740Of, r8d0740Line, r8d0740Level, isR8D0740, r8d0740Ids } from '../shared/social/npcR8d0740'

describe('NPC 亲切骨', () => {
  it('每人都有亲切骨记录', () => {
    for (const key of Object.keys(R8D0740)) {
      const v = r8d0740Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0740Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0740)[0]
    const v = r8d0740Of(key)!
    v.text = '污染'
    expect(r8d0740Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0740Of(bad)).toBeNull()
      expect(r8d0740Line(bad)).toBe('')
      expect(r8d0740Level(bad)).toBe(0)
      expect(isR8D0740(bad)).toBe(false)
    }
  })

  it('r8d0740Ids 与表键一致', () => {
    expect(r8d0740Ids()).toEqual(Object.keys(R8D0740))
  })

  it('r8d0740Level / isR8D0740 一致', () => {
    for (const key of Object.keys(R8D0740)) expect(r8d0740Level(key)).toBe(r8d0740Of(key)!.level)
    const hit = Object.keys(R8D0740).find((k) => r8d0740Level(k) >= 5)!
    expect(isR8D0740(hit)).toBe(true)
    expect(isR8D0740('nope')).toBe(false)
  })

  it('r8d0740Line 含文字', () => {
    const key = Object.keys(R8D0740)[0]
    expect(r8d0740Line(key)).toContain(r8d0740Of(key)!.text)
  })
})
