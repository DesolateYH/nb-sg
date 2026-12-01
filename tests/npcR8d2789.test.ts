import { describe, it, expect } from 'vitest'
import { R8D2789, r8d2789Of, r8d2789Line, r8d2789Level, isR8D2789, r8d2789Ids } from '../shared/social/npcR8d2789'

describe('NPC 守信朗', () => {
  it('每人都有守信朗记录', () => {
    for (const key of Object.keys(R8D2789)) {
      const v = r8d2789Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2789Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2789)[0]
    const v = r8d2789Of(key)!
    v.text = '污染'
    expect(r8d2789Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2789Of(bad)).toBeNull()
      expect(r8d2789Line(bad)).toBe('')
      expect(r8d2789Level(bad)).toBe(0)
      expect(isR8D2789(bad)).toBe(false)
    }
  })

  it('r8d2789Ids 与表键一致', () => {
    expect(r8d2789Ids()).toEqual(Object.keys(R8D2789))
  })

  it('r8d2789Level / isR8D2789 一致', () => {
    for (const key of Object.keys(R8D2789)) expect(r8d2789Level(key)).toBe(r8d2789Of(key)!.level)
    const hit = Object.keys(R8D2789).find((k) => r8d2789Level(k) >= 4)!
    expect(isR8D2789(hit)).toBe(true)
    expect(isR8D2789('nope')).toBe(false)
  })

  it('r8d2789Line 含文字', () => {
    const key = Object.keys(R8D2789)[0]
    expect(r8d2789Line(key)).toContain(r8d2789Of(key)!.text)
  })
})
