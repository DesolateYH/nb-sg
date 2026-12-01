import { describe, it, expect } from 'vitest'
import { R8D2740, r8d2740Of, r8d2740Line, r8d2740Level, isR8D2740, r8d2740Ids } from '../shared/social/npcR8d2740'

describe('NPC 亲切朗', () => {
  it('每人都有亲切朗记录', () => {
    for (const key of Object.keys(R8D2740)) {
      const v = r8d2740Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2740Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2740)[0]
    const v = r8d2740Of(key)!
    v.text = '污染'
    expect(r8d2740Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2740Of(bad)).toBeNull()
      expect(r8d2740Line(bad)).toBe('')
      expect(r8d2740Level(bad)).toBe(0)
      expect(isR8D2740(bad)).toBe(false)
    }
  })

  it('r8d2740Ids 与表键一致', () => {
    expect(r8d2740Ids()).toEqual(Object.keys(R8D2740))
  })

  it('r8d2740Level / isR8D2740 一致', () => {
    for (const key of Object.keys(R8D2740)) expect(r8d2740Level(key)).toBe(r8d2740Of(key)!.level)
    const hit = Object.keys(R8D2740).find((k) => r8d2740Level(k) >= 5)!
    expect(isR8D2740(hit)).toBe(true)
    expect(isR8D2740('nope')).toBe(false)
  })

  it('r8d2740Line 含文字', () => {
    const key = Object.keys(R8D2740)[0]
    expect(r8d2740Line(key)).toContain(r8d2740Of(key)!.text)
  })
})
