import { describe, it, expect } from 'vitest'
import { R8D0343, r8d0343Of, r8d0343Line, r8d0343Level, isR8D0343, r8d0343Ids } from '../shared/social/npcR8d0343'

describe('NPC 谨慎心', () => {
  it('每人都有谨慎心记录', () => {
    for (const key of Object.keys(R8D0343)) {
      const v = r8d0343Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0343Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0343)[0]
    const v = r8d0343Of(key)!
    v.text = '污染'
    expect(r8d0343Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0343Of(bad)).toBeNull()
      expect(r8d0343Line(bad)).toBe('')
      expect(r8d0343Level(bad)).toBe(0)
      expect(isR8D0343(bad)).toBe(false)
    }
  })

  it('r8d0343Ids 与表键一致', () => {
    expect(r8d0343Ids()).toEqual(Object.keys(R8D0343))
  })

  it('r8d0343Level / isR8D0343 一致', () => {
    for (const key of Object.keys(R8D0343)) expect(r8d0343Level(key)).toBe(r8d0343Of(key)!.level)
    const hit = Object.keys(R8D0343).find((k) => r8d0343Level(k) >= 3)!
    expect(isR8D0343(hit)).toBe(true)
    expect(isR8D0343('nope')).toBe(false)
  })

  it('r8d0343Line 含文字', () => {
    const key = Object.keys(R8D0343)[0]
    expect(r8d0343Line(key)).toContain(r8d0343Of(key)!.text)
  })
})
