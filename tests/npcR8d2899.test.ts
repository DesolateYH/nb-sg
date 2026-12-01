import { describe, it, expect } from 'vitest'
import { R8D2899, r8d2899Of, r8d2899Line, r8d2899Level, isR8D2899, r8d2899Ids } from '../shared/social/npcR8d2899'

describe('NPC 机智肃', () => {
  it('每人都有机智肃记录', () => {
    for (const key of Object.keys(R8D2899)) {
      const v = r8d2899Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2899Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2899)[0]
    const v = r8d2899Of(key)!
    v.text = '污染'
    expect(r8d2899Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2899Of(bad)).toBeNull()
      expect(r8d2899Line(bad)).toBe('')
      expect(r8d2899Level(bad)).toBe(0)
      expect(isR8D2899(bad)).toBe(false)
    }
  })

  it('r8d2899Ids 与表键一致', () => {
    expect(r8d2899Ids()).toEqual(Object.keys(R8D2899))
  })

  it('r8d2899Level / isR8D2899 一致', () => {
    for (const key of Object.keys(R8D2899)) expect(r8d2899Level(key)).toBe(r8d2899Of(key)!.level)
    const hit = Object.keys(R8D2899).find((k) => r8d2899Level(k) >= 4)!
    expect(isR8D2899(hit)).toBe(true)
    expect(isR8D2899('nope')).toBe(false)
  })

  it('r8d2899Line 含文字', () => {
    const key = Object.keys(R8D2899)[0]
    expect(r8d2899Line(key)).toContain(r8d2899Of(key)!.text)
  })
})
