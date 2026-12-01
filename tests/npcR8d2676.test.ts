import { describe, it, expect } from 'vitest'
import { R8D2676, r8d2676Of, r8d2676Line, r8d2676Level, isR8D2676, r8d2676Ids } from '../shared/social/npcR8d2676'

describe('NPC 直率韧', () => {
  it('每人都有直率韧记录', () => {
    for (const key of Object.keys(R8D2676)) {
      const v = r8d2676Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2676Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2676)[0]
    const v = r8d2676Of(key)!
    v.text = '污染'
    expect(r8d2676Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2676Of(bad)).toBeNull()
      expect(r8d2676Line(bad)).toBe('')
      expect(r8d2676Level(bad)).toBe(0)
      expect(isR8D2676(bad)).toBe(false)
    }
  })

  it('r8d2676Ids 与表键一致', () => {
    expect(r8d2676Ids()).toEqual(Object.keys(R8D2676))
  })

  it('r8d2676Level / isR8D2676 一致', () => {
    for (const key of Object.keys(R8D2676)) expect(r8d2676Level(key)).toBe(r8d2676Of(key)!.level)
    const hit = Object.keys(R8D2676).find((k) => r8d2676Level(k) >= 1)!
    expect(isR8D2676(hit)).toBe(true)
    expect(isR8D2676('nope')).toBe(false)
  })

  it('r8d2676Line 含文字', () => {
    const key = Object.keys(R8D2676)[0]
    expect(r8d2676Line(key)).toContain(r8d2676Of(key)!.text)
  })
})
