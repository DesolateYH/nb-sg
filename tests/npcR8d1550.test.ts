import { describe, it, expect } from 'vitest'
import { R8D1550, r8d1550Of, r8d1550Line, r8d1550Level, isR8D1550, r8d1550Ids } from '../shared/social/npcR8d1550'

describe('NPC 世故见', () => {
  it('每人都有世故见记录', () => {
    for (const key of Object.keys(R8D1550)) {
      const v = r8d1550Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1550Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1550)[0]
    const v = r8d1550Of(key)!
    v.text = '污染'
    expect(r8d1550Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1550Of(bad)).toBeNull()
      expect(r8d1550Line(bad)).toBe('')
      expect(r8d1550Level(bad)).toBe(0)
      expect(isR8D1550(bad)).toBe(false)
    }
  })

  it('r8d1550Ids 与表键一致', () => {
    expect(r8d1550Ids()).toEqual(Object.keys(R8D1550))
  })

  it('r8d1550Level / isR8D1550 一致', () => {
    for (const key of Object.keys(R8D1550)) expect(r8d1550Level(key)).toBe(r8d1550Of(key)!.level)
    const hit = Object.keys(R8D1550).find((k) => r8d1550Level(k) >= 5)!
    expect(isR8D1550(hit)).toBe(true)
    expect(isR8D1550('nope')).toBe(false)
  })

  it('r8d1550Line 含文字', () => {
    const key = Object.keys(R8D1550)[0]
    expect(r8d1550Line(key)).toContain(r8d1550Of(key)!.text)
  })
})
