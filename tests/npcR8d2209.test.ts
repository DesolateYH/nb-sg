import { describe, it, expect } from 'vitest'
import { R8D2209, r8d2209Of, r8d2209Line, r8d2209Level, isR8D2209, r8d2209Ids } from '../shared/social/npcR8d2209'

describe('NPC 沉着态', () => {
  it('每人都有沉着态记录', () => {
    for (const key of Object.keys(R8D2209)) {
      const v = r8d2209Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2209Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2209)[0]
    const v = r8d2209Of(key)!
    v.text = '污染'
    expect(r8d2209Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2209Of(bad)).toBeNull()
      expect(r8d2209Line(bad)).toBe('')
      expect(r8d2209Level(bad)).toBe(0)
      expect(isR8D2209(bad)).toBe(false)
    }
  })

  it('r8d2209Ids 与表键一致', () => {
    expect(r8d2209Ids()).toEqual(Object.keys(R8D2209))
  })

  it('r8d2209Level / isR8D2209 一致', () => {
    for (const key of Object.keys(R8D2209)) expect(r8d2209Level(key)).toBe(r8d2209Of(key)!.level)
    const hit = Object.keys(R8D2209).find((k) => r8d2209Level(k) >= 4)!
    expect(isR8D2209(hit)).toBe(true)
    expect(isR8D2209('nope')).toBe(false)
  })

  it('r8d2209Line 含文字', () => {
    const key = Object.keys(R8D2209)[0]
    expect(r8d2209Line(key)).toContain(r8d2209Of(key)!.text)
  })
})
