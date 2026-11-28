import { describe, it, expect } from 'vitest'
import { R8D0487, r8d0487Of, r8d0487Line, r8d0487Level, isR8D0487, r8d0487Ids } from '../shared/social/npcR8d0487'

describe('NPC 廉洁气', () => {
  it('每人都有廉洁气记录', () => {
    for (const key of Object.keys(R8D0487)) {
      const v = r8d0487Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0487Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0487)[0]
    const v = r8d0487Of(key)!
    v.text = '污染'
    expect(r8d0487Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0487Of(bad)).toBeNull()
      expect(r8d0487Line(bad)).toBe('')
      expect(r8d0487Level(bad)).toBe(0)
      expect(isR8D0487(bad)).toBe(false)
    }
  })

  it('r8d0487Ids 与表键一致', () => {
    expect(r8d0487Ids()).toEqual(Object.keys(R8D0487))
  })

  it('r8d0487Level / isR8D0487 一致', () => {
    for (const key of Object.keys(R8D0487)) expect(r8d0487Level(key)).toBe(r8d0487Of(key)!.level)
    const hit = Object.keys(R8D0487).find((k) => r8d0487Level(k) >= 2)!
    expect(isR8D0487(hit)).toBe(true)
    expect(isR8D0487('nope')).toBe(false)
  })

  it('r8d0487Line 含文字', () => {
    const key = Object.keys(R8D0487)[0]
    expect(r8d0487Line(key)).toContain(r8d0487Of(key)!.text)
  })
})
