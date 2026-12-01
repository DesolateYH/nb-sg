import { describe, it, expect } from 'vitest'
import { R8D2498, r8d2498Of, r8d2498Line, r8d2498Level, isR8D2498, r8d2498Ids } from '../shared/social/npcR8d2498'

describe('NPC 毅力魄', () => {
  it('每人都有毅力魄记录', () => {
    for (const key of Object.keys(R8D2498)) {
      const v = r8d2498Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2498Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2498)[0]
    const v = r8d2498Of(key)!
    v.text = '污染'
    expect(r8d2498Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2498Of(bad)).toBeNull()
      expect(r8d2498Line(bad)).toBe('')
      expect(r8d2498Level(bad)).toBe(0)
      expect(isR8D2498(bad)).toBe(false)
    }
  })

  it('r8d2498Ids 与表键一致', () => {
    expect(r8d2498Ids()).toEqual(Object.keys(R8D2498))
  })

  it('r8d2498Level / isR8D2498 一致', () => {
    for (const key of Object.keys(R8D2498)) expect(r8d2498Level(key)).toBe(r8d2498Of(key)!.level)
    const hit = Object.keys(R8D2498).find((k) => r8d2498Level(k) >= 3)!
    expect(isR8D2498(hit)).toBe(true)
    expect(isR8D2498('nope')).toBe(false)
  })

  it('r8d2498Line 含文字', () => {
    const key = Object.keys(R8D2498)[0]
    expect(r8d2498Line(key)).toContain(r8d2498Of(key)!.text)
  })
})
