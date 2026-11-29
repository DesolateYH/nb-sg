import { describe, it, expect } from 'vitest'
import { R8D0889, r8d0889Of, r8d0889Line, r8d0889Level, isR8D0889, r8d0889Ids } from '../shared/social/npcR8d0889'

describe('NPC 守信胆', () => {
  it('每人都有守信胆记录', () => {
    for (const key of Object.keys(R8D0889)) {
      const v = r8d0889Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0889Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0889)[0]
    const v = r8d0889Of(key)!
    v.text = '污染'
    expect(r8d0889Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0889Of(bad)).toBeNull()
      expect(r8d0889Line(bad)).toBe('')
      expect(r8d0889Level(bad)).toBe(0)
      expect(isR8D0889(bad)).toBe(false)
    }
  })

  it('r8d0889Ids 与表键一致', () => {
    expect(r8d0889Ids()).toEqual(Object.keys(R8D0889))
  })

  it('r8d0889Level / isR8D0889 一致', () => {
    for (const key of Object.keys(R8D0889)) expect(r8d0889Level(key)).toBe(r8d0889Of(key)!.level)
    const hit = Object.keys(R8D0889).find((k) => r8d0889Level(k) >= 4)!
    expect(isR8D0889(hit)).toBe(true)
    expect(isR8D0889('nope')).toBe(false)
  })

  it('r8d0889Line 含文字', () => {
    const key = Object.keys(R8D0889)[0]
    expect(r8d0889Line(key)).toContain(r8d0889Of(key)!.text)
  })
})
