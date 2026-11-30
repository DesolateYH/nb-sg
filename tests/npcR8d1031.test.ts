import { describe, it, expect } from 'vitest'
import { R8D1031, r8d1031Of, r8d1031Line, r8d1031Level, isR8D1031, r8d1031Ids } from '../shared/social/npcR8d1031'

describe('NPC 热忱志', () => {
  it('每人都有热忱志记录', () => {
    for (const key of Object.keys(R8D1031)) {
      const v = r8d1031Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1031Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1031)[0]
    const v = r8d1031Of(key)!
    v.text = '污染'
    expect(r8d1031Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1031Of(bad)).toBeNull()
      expect(r8d1031Line(bad)).toBe('')
      expect(r8d1031Level(bad)).toBe(0)
      expect(isR8D1031(bad)).toBe(false)
    }
  })

  it('r8d1031Ids 与表键一致', () => {
    expect(r8d1031Ids()).toEqual(Object.keys(R8D1031))
  })

  it('r8d1031Level / isR8D1031 一致', () => {
    for (const key of Object.keys(R8D1031)) expect(r8d1031Level(key)).toBe(r8d1031Of(key)!.level)
    const hit = Object.keys(R8D1031).find((k) => r8d1031Level(k) >= 1)!
    expect(isR8D1031(hit)).toBe(true)
    expect(isR8D1031('nope')).toBe(false)
  })

  it('r8d1031Line 含文字', () => {
    const key = Object.keys(R8D1031)[0]
    expect(r8d1031Line(key)).toContain(r8d1031Of(key)!.text)
  })
})
