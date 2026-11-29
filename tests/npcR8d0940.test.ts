import { describe, it, expect } from 'vitest'
import { R8D0940, r8d0940Of, r8d0940Line, r8d0940Level, isR8D0940, r8d0940Ids } from '../shared/social/npcR8d0940'

describe('NPC 亲切锋', () => {
  it('每人都有亲切锋记录', () => {
    for (const key of Object.keys(R8D0940)) {
      const v = r8d0940Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0940Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0940)[0]
    const v = r8d0940Of(key)!
    v.text = '污染'
    expect(r8d0940Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0940Of(bad)).toBeNull()
      expect(r8d0940Line(bad)).toBe('')
      expect(r8d0940Level(bad)).toBe(0)
      expect(isR8D0940(bad)).toBe(false)
    }
  })

  it('r8d0940Ids 与表键一致', () => {
    expect(r8d0940Ids()).toEqual(Object.keys(R8D0940))
  })

  it('r8d0940Level / isR8D0940 一致', () => {
    for (const key of Object.keys(R8D0940)) expect(r8d0940Level(key)).toBe(r8d0940Of(key)!.level)
    const hit = Object.keys(R8D0940).find((k) => r8d0940Level(k) >= 5)!
    expect(isR8D0940(hit)).toBe(true)
    expect(isR8D0940('nope')).toBe(false)
  })

  it('r8d0940Line 含文字', () => {
    const key = Object.keys(R8D0940)[0]
    expect(r8d0940Line(key)).toContain(r8d0940Of(key)!.text)
  })
})
