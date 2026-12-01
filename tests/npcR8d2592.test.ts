import { describe, it, expect } from 'vitest'
import { R8D2592, r8d2592Of, r8d2592Line, r8d2592Level, isR8D2592, r8d2592Ids } from '../shared/social/npcR8d2592'

describe('NPC 担当锐', () => {
  it('每人都有担当锐记录', () => {
    for (const key of Object.keys(R8D2592)) {
      const v = r8d2592Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2592Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2592)[0]
    const v = r8d2592Of(key)!
    v.text = '污染'
    expect(r8d2592Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2592Of(bad)).toBeNull()
      expect(r8d2592Line(bad)).toBe('')
      expect(r8d2592Level(bad)).toBe(0)
      expect(isR8D2592(bad)).toBe(false)
    }
  })

  it('r8d2592Ids 与表键一致', () => {
    expect(r8d2592Ids()).toEqual(Object.keys(R8D2592))
  })

  it('r8d2592Level / isR8D2592 一致', () => {
    for (const key of Object.keys(R8D2592)) expect(r8d2592Level(key)).toBe(r8d2592Of(key)!.level)
    const hit = Object.keys(R8D2592).find((k) => r8d2592Level(k) >= 2)!
    expect(isR8D2592(hit)).toBe(true)
    expect(isR8D2592('nope')).toBe(false)
  })

  it('r8d2592Line 含文字', () => {
    const key = Object.keys(R8D2592)[0]
    expect(r8d2592Line(key)).toContain(r8d2592Of(key)!.text)
  })
})
