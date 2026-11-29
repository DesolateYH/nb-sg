import { describe, it, expect } from 'vitest'
import { R8D0676, r8d0676Of, r8d0676Line, r8d0676Level, isR8D0676, r8d0676Ids } from '../shared/social/npcR8d0676'

describe('NPC 直率韵', () => {
  it('每人都有直率韵记录', () => {
    for (const key of Object.keys(R8D0676)) {
      const v = r8d0676Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0676Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0676)[0]
    const v = r8d0676Of(key)!
    v.text = '污染'
    expect(r8d0676Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0676Of(bad)).toBeNull()
      expect(r8d0676Line(bad)).toBe('')
      expect(r8d0676Level(bad)).toBe(0)
      expect(isR8D0676(bad)).toBe(false)
    }
  })

  it('r8d0676Ids 与表键一致', () => {
    expect(r8d0676Ids()).toEqual(Object.keys(R8D0676))
  })

  it('r8d0676Level / isR8D0676 一致', () => {
    for (const key of Object.keys(R8D0676)) expect(r8d0676Level(key)).toBe(r8d0676Of(key)!.level)
    const hit = Object.keys(R8D0676).find((k) => r8d0676Level(k) >= 1)!
    expect(isR8D0676(hit)).toBe(true)
    expect(isR8D0676('nope')).toBe(false)
  })

  it('r8d0676Line 含文字', () => {
    const key = Object.keys(R8D0676)[0]
    expect(r8d0676Line(key)).toContain(r8d0676Of(key)!.text)
  })
})
