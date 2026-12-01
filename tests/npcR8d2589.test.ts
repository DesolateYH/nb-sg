import { describe, it, expect } from 'vitest'
import { R8D2589, r8d2589Of, r8d2589Line, r8d2589Level, isR8D2589, r8d2589Ids } from '../shared/social/npcR8d2589'

describe('NPC 守信锐', () => {
  it('每人都有守信锐记录', () => {
    for (const key of Object.keys(R8D2589)) {
      const v = r8d2589Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2589Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2589)[0]
    const v = r8d2589Of(key)!
    v.text = '污染'
    expect(r8d2589Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2589Of(bad)).toBeNull()
      expect(r8d2589Line(bad)).toBe('')
      expect(r8d2589Level(bad)).toBe(0)
      expect(isR8D2589(bad)).toBe(false)
    }
  })

  it('r8d2589Ids 与表键一致', () => {
    expect(r8d2589Ids()).toEqual(Object.keys(R8D2589))
  })

  it('r8d2589Level / isR8D2589 一致', () => {
    for (const key of Object.keys(R8D2589)) expect(r8d2589Level(key)).toBe(r8d2589Of(key)!.level)
    const hit = Object.keys(R8D2589).find((k) => r8d2589Level(k) >= 4)!
    expect(isR8D2589(hit)).toBe(true)
    expect(isR8D2589('nope')).toBe(false)
  })

  it('r8d2589Line 含文字', () => {
    const key = Object.keys(R8D2589)[0]
    expect(r8d2589Line(key)).toContain(r8d2589Of(key)!.text)
  })
})
