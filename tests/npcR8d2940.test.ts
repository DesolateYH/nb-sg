import { describe, it, expect } from 'vitest'
import { R8D2940, r8d2940Of, r8d2940Line, r8d2940Level, isR8D2940, r8d2940Ids } from '../shared/social/npcR8d2940'

describe('NPC 亲切穆', () => {
  it('每人都有亲切穆记录', () => {
    for (const key of Object.keys(R8D2940)) {
      const v = r8d2940Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2940Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2940)[0]
    const v = r8d2940Of(key)!
    v.text = '污染'
    expect(r8d2940Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2940Of(bad)).toBeNull()
      expect(r8d2940Line(bad)).toBe('')
      expect(r8d2940Level(bad)).toBe(0)
      expect(isR8D2940(bad)).toBe(false)
    }
  })

  it('r8d2940Ids 与表键一致', () => {
    expect(r8d2940Ids()).toEqual(Object.keys(R8D2940))
  })

  it('r8d2940Level / isR8D2940 一致', () => {
    for (const key of Object.keys(R8D2940)) expect(r8d2940Level(key)).toBe(r8d2940Of(key)!.level)
    const hit = Object.keys(R8D2940).find((k) => r8d2940Level(k) >= 5)!
    expect(isR8D2940(hit)).toBe(true)
    expect(isR8D2940('nope')).toBe(false)
  })

  it('r8d2940Line 含文字', () => {
    const key = Object.keys(R8D2940)[0]
    expect(r8d2940Line(key)).toContain(r8d2940Of(key)!.text)
  })
})
