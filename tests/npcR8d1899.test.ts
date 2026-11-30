import { describe, it, expect } from 'vitest'
import { R8D1899, r8d1899Of, r8d1899Line, r8d1899Level, isR8D1899, r8d1899Ids } from '../shared/social/npcR8d1899'

describe('NPC 机智格', () => {
  it('每人都有机智格记录', () => {
    for (const key of Object.keys(R8D1899)) {
      const v = r8d1899Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1899Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1899)[0]
    const v = r8d1899Of(key)!
    v.text = '污染'
    expect(r8d1899Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1899Of(bad)).toBeNull()
      expect(r8d1899Line(bad)).toBe('')
      expect(r8d1899Level(bad)).toBe(0)
      expect(isR8D1899(bad)).toBe(false)
    }
  })

  it('r8d1899Ids 与表键一致', () => {
    expect(r8d1899Ids()).toEqual(Object.keys(R8D1899))
  })

  it('r8d1899Level / isR8D1899 一致', () => {
    for (const key of Object.keys(R8D1899)) expect(r8d1899Level(key)).toBe(r8d1899Of(key)!.level)
    const hit = Object.keys(R8D1899).find((k) => r8d1899Level(k) >= 4)!
    expect(isR8D1899(hit)).toBe(true)
    expect(isR8D1899('nope')).toBe(false)
  })

  it('r8d1899Line 含文字', () => {
    const key = Object.keys(R8D1899)[0]
    expect(r8d1899Line(key)).toContain(r8d1899Of(key)!.text)
  })
})
