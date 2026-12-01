import { describe, it, expect } from 'vitest'
import { R8D2645, r8d2645Of, r8d2645Line, r8d2645Level, isR8D2645, r8d2645Ids } from '../shared/social/npcR8d2645'

describe('NPC 警觉韧', () => {
  it('每人都有警觉韧记录', () => {
    for (const key of Object.keys(R8D2645)) {
      const v = r8d2645Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2645Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2645)[0]
    const v = r8d2645Of(key)!
    v.text = '污染'
    expect(r8d2645Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2645Of(bad)).toBeNull()
      expect(r8d2645Line(bad)).toBe('')
      expect(r8d2645Level(bad)).toBe(0)
      expect(isR8D2645(bad)).toBe(false)
    }
  })

  it('r8d2645Ids 与表键一致', () => {
    expect(r8d2645Ids()).toEqual(Object.keys(R8D2645))
  })

  it('r8d2645Level / isR8D2645 一致', () => {
    for (const key of Object.keys(R8D2645)) expect(r8d2645Level(key)).toBe(r8d2645Of(key)!.level)
    const hit = Object.keys(R8D2645).find((k) => r8d2645Level(k) >= 5)!
    expect(isR8D2645(hit)).toBe(true)
    expect(isR8D2645('nope')).toBe(false)
  })

  it('r8d2645Line 含文字', () => {
    const key = Object.keys(R8D2645)[0]
    expect(r8d2645Line(key)).toContain(r8d2645Of(key)!.text)
  })
})
