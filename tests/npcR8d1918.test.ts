import { describe, it, expect } from 'vitest'
import { R8D1918, r8d1918Of, r8d1918Line, r8d1918Level, isR8D1918, r8d1918Ids } from '../shared/social/npcR8d1918'

describe('NPC 勤勉怀', () => {
  it('每人都有勤勉怀记录', () => {
    for (const key of Object.keys(R8D1918)) {
      const v = r8d1918Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1918Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1918)[0]
    const v = r8d1918Of(key)!
    v.text = '污染'
    expect(r8d1918Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1918Of(bad)).toBeNull()
      expect(r8d1918Line(bad)).toBe('')
      expect(r8d1918Level(bad)).toBe(0)
      expect(isR8D1918(bad)).toBe(false)
    }
  })

  it('r8d1918Ids 与表键一致', () => {
    expect(r8d1918Ids()).toEqual(Object.keys(R8D1918))
  })

  it('r8d1918Level / isR8D1918 一致', () => {
    for (const key of Object.keys(R8D1918)) expect(r8d1918Level(key)).toBe(r8d1918Of(key)!.level)
    const hit = Object.keys(R8D1918).find((k) => r8d1918Level(k) >= 3)!
    expect(isR8D1918(hit)).toBe(true)
    expect(isR8D1918('nope')).toBe(false)
  })

  it('r8d1918Line 含文字', () => {
    const key = Object.keys(R8D1918)[0]
    expect(r8d1918Line(key)).toContain(r8d1918Of(key)!.text)
  })
})
