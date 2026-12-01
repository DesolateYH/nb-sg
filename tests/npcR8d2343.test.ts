import { describe, it, expect } from 'vitest'
import { R8D2343, r8d2343Of, r8d2343Line, r8d2343Level, isR8D2343, r8d2343Ids } from '../shared/social/npcR8d2343'

describe('NPC 谨慎魂', () => {
  it('每人都有谨慎魂记录', () => {
    for (const key of Object.keys(R8D2343)) {
      const v = r8d2343Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2343Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2343)[0]
    const v = r8d2343Of(key)!
    v.text = '污染'
    expect(r8d2343Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2343Of(bad)).toBeNull()
      expect(r8d2343Line(bad)).toBe('')
      expect(r8d2343Level(bad)).toBe(0)
      expect(isR8D2343(bad)).toBe(false)
    }
  })

  it('r8d2343Ids 与表键一致', () => {
    expect(r8d2343Ids()).toEqual(Object.keys(R8D2343))
  })

  it('r8d2343Level / isR8D2343 一致', () => {
    for (const key of Object.keys(R8D2343)) expect(r8d2343Level(key)).toBe(r8d2343Of(key)!.level)
    const hit = Object.keys(R8D2343).find((k) => r8d2343Level(k) >= 3)!
    expect(isR8D2343(hit)).toBe(true)
    expect(isR8D2343('nope')).toBe(false)
  })

  it('r8d2343Line 含文字', () => {
    const key = Object.keys(R8D2343)[0]
    expect(r8d2343Line(key)).toContain(r8d2343Of(key)!.text)
  })
})
