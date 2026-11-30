import { describe, it, expect } from 'vitest'
import { R8D1592, r8d1592Of, r8d1592Line, r8d1592Level, isR8D1592, r8d1592Ids } from '../shared/social/npcR8d1592'

describe('NPC 担当见', () => {
  it('每人都有担当见记录', () => {
    for (const key of Object.keys(R8D1592)) {
      const v = r8d1592Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1592Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1592)[0]
    const v = r8d1592Of(key)!
    v.text = '污染'
    expect(r8d1592Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1592Of(bad)).toBeNull()
      expect(r8d1592Line(bad)).toBe('')
      expect(r8d1592Level(bad)).toBe(0)
      expect(isR8D1592(bad)).toBe(false)
    }
  })

  it('r8d1592Ids 与表键一致', () => {
    expect(r8d1592Ids()).toEqual(Object.keys(R8D1592))
  })

  it('r8d1592Level / isR8D1592 一致', () => {
    for (const key of Object.keys(R8D1592)) expect(r8d1592Level(key)).toBe(r8d1592Of(key)!.level)
    const hit = Object.keys(R8D1592).find((k) => r8d1592Level(k) >= 2)!
    expect(isR8D1592(hit)).toBe(true)
    expect(isR8D1592('nope')).toBe(false)
  })

  it('r8d1592Line 含文字', () => {
    const key = Object.keys(R8D1592)[0]
    expect(r8d1592Line(key)).toContain(r8d1592Of(key)!.text)
  })
})
