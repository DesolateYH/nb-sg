import { describe, it, expect } from 'vitest'
import { R8D0592, r8d0592Of, r8d0592Line, r8d0592Level, isR8D0592, r8d0592Ids } from '../shared/social/npcR8d0592'

describe('NPC 担当神', () => {
  it('每人都有担当神记录', () => {
    for (const key of Object.keys(R8D0592)) {
      const v = r8d0592Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0592Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0592)[0]
    const v = r8d0592Of(key)!
    v.text = '污染'
    expect(r8d0592Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0592Of(bad)).toBeNull()
      expect(r8d0592Line(bad)).toBe('')
      expect(r8d0592Level(bad)).toBe(0)
      expect(isR8D0592(bad)).toBe(false)
    }
  })

  it('r8d0592Ids 与表键一致', () => {
    expect(r8d0592Ids()).toEqual(Object.keys(R8D0592))
  })

  it('r8d0592Level / isR8D0592 一致', () => {
    for (const key of Object.keys(R8D0592)) expect(r8d0592Level(key)).toBe(r8d0592Of(key)!.level)
    const hit = Object.keys(R8D0592).find((k) => r8d0592Level(k) >= 2)!
    expect(isR8D0592(hit)).toBe(true)
    expect(isR8D0592('nope')).toBe(false)
  })

  it('r8d0592Line 含文字', () => {
    const key = Object.keys(R8D0592)[0]
    expect(r8d0592Line(key)).toContain(r8d0592Of(key)!.text)
  })
})
