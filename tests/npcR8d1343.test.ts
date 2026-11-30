import { describe, it, expect } from 'vitest'
import { R8D1343, r8d1343Of, r8d1343Line, r8d1343Level, isR8D1343, r8d1343Ids } from '../shared/social/npcR8d1343'

describe('NPC 谨慎念', () => {
  it('每人都有谨慎念记录', () => {
    for (const key of Object.keys(R8D1343)) {
      const v = r8d1343Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1343Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1343)[0]
    const v = r8d1343Of(key)!
    v.text = '污染'
    expect(r8d1343Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1343Of(bad)).toBeNull()
      expect(r8d1343Line(bad)).toBe('')
      expect(r8d1343Level(bad)).toBe(0)
      expect(isR8D1343(bad)).toBe(false)
    }
  })

  it('r8d1343Ids 与表键一致', () => {
    expect(r8d1343Ids()).toEqual(Object.keys(R8D1343))
  })

  it('r8d1343Level / isR8D1343 一致', () => {
    for (const key of Object.keys(R8D1343)) expect(r8d1343Level(key)).toBe(r8d1343Of(key)!.level)
    const hit = Object.keys(R8D1343).find((k) => r8d1343Level(k) >= 3)!
    expect(isR8D1343(hit)).toBe(true)
    expect(isR8D1343('nope')).toBe(false)
  })

  it('r8d1343Line 含文字', () => {
    const key = Object.keys(R8D1343)[0]
    expect(r8d1343Line(key)).toContain(r8d1343Of(key)!.text)
  })
})
