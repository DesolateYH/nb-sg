import { describe, it, expect } from 'vitest'
import { R8D0445, r8d0445Of, r8d0445Line, r8d0445Level, isR8D0445, r8d0445Ids } from '../shared/social/npcR8d0445'

describe('NPC 警觉气', () => {
  it('每人都有警觉气记录', () => {
    for (const key of Object.keys(R8D0445)) {
      const v = r8d0445Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0445Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0445)[0]
    const v = r8d0445Of(key)!
    v.text = '污染'
    expect(r8d0445Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0445Of(bad)).toBeNull()
      expect(r8d0445Line(bad)).toBe('')
      expect(r8d0445Level(bad)).toBe(0)
      expect(isR8D0445(bad)).toBe(false)
    }
  })

  it('r8d0445Ids 与表键一致', () => {
    expect(r8d0445Ids()).toEqual(Object.keys(R8D0445))
  })

  it('r8d0445Level / isR8D0445 一致', () => {
    for (const key of Object.keys(R8D0445)) expect(r8d0445Level(key)).toBe(r8d0445Of(key)!.level)
    const hit = Object.keys(R8D0445).find((k) => r8d0445Level(k) >= 5)!
    expect(isR8D0445(hit)).toBe(true)
    expect(isR8D0445('nope')).toBe(false)
  })

  it('r8d0445Line 含文字', () => {
    const key = Object.keys(R8D0445)[0]
    expect(r8d0445Line(key)).toContain(r8d0445Of(key)!.text)
  })
})
