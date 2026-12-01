import { describe, it, expect } from 'vitest'
import { R8D2550, r8d2550Of, r8d2550Line, r8d2550Level, isR8D2550, r8d2550Ids } from '../shared/social/npcR8d2550'

describe('NPC 世故锐', () => {
  it('每人都有世故锐记录', () => {
    for (const key of Object.keys(R8D2550)) {
      const v = r8d2550Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2550Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2550)[0]
    const v = r8d2550Of(key)!
    v.text = '污染'
    expect(r8d2550Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2550Of(bad)).toBeNull()
      expect(r8d2550Line(bad)).toBe('')
      expect(r8d2550Level(bad)).toBe(0)
      expect(isR8D2550(bad)).toBe(false)
    }
  })

  it('r8d2550Ids 与表键一致', () => {
    expect(r8d2550Ids()).toEqual(Object.keys(R8D2550))
  })

  it('r8d2550Level / isR8D2550 一致', () => {
    for (const key of Object.keys(R8D2550)) expect(r8d2550Level(key)).toBe(r8d2550Of(key)!.level)
    const hit = Object.keys(R8D2550).find((k) => r8d2550Level(k) >= 5)!
    expect(isR8D2550(hit)).toBe(true)
    expect(isR8D2550('nope')).toBe(false)
  })

  it('r8d2550Line 含文字', () => {
    const key = Object.keys(R8D2550)[0]
    expect(r8d2550Line(key)).toContain(r8d2550Of(key)!.text)
  })
})
