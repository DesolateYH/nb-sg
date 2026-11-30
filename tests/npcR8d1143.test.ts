import { describe, it, expect } from 'vitest'
import { R8D1143, r8d1143Of, r8d1143Line, r8d1143Level, isR8D1143, r8d1143Ids } from '../shared/social/npcR8d1143'

describe('NPC 谨慎情', () => {
  it('每人都有谨慎情记录', () => {
    for (const key of Object.keys(R8D1143)) {
      const v = r8d1143Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1143Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1143)[0]
    const v = r8d1143Of(key)!
    v.text = '污染'
    expect(r8d1143Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1143Of(bad)).toBeNull()
      expect(r8d1143Line(bad)).toBe('')
      expect(r8d1143Level(bad)).toBe(0)
      expect(isR8D1143(bad)).toBe(false)
    }
  })

  it('r8d1143Ids 与表键一致', () => {
    expect(r8d1143Ids()).toEqual(Object.keys(R8D1143))
  })

  it('r8d1143Level / isR8D1143 一致', () => {
    for (const key of Object.keys(R8D1143)) expect(r8d1143Level(key)).toBe(r8d1143Of(key)!.level)
    const hit = Object.keys(R8D1143).find((k) => r8d1143Level(k) >= 3)!
    expect(isR8D1143(hit)).toBe(true)
    expect(isR8D1143('nope')).toBe(false)
  })

  it('r8d1143Line 含文字', () => {
    const key = Object.keys(R8D1143)[0]
    expect(r8d1143Line(key)).toContain(r8d1143Of(key)!.text)
  })
})
