import { describe, it, expect } from 'vitest'
import { R8D1483, r8d1483Of, r8d1483Line, r8d1483Level, isR8D1483, r8d1483Ids } from '../shared/social/npcR8d1483'

describe('NPC 勤俭思', () => {
  it('每人都有勤俭思记录', () => {
    for (const key of Object.keys(R8D1483)) {
      const v = r8d1483Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1483Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1483)[0]
    const v = r8d1483Of(key)!
    v.text = '污染'
    expect(r8d1483Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1483Of(bad)).toBeNull()
      expect(r8d1483Line(bad)).toBe('')
      expect(r8d1483Level(bad)).toBe(0)
      expect(isR8D1483(bad)).toBe(false)
    }
  })

  it('r8d1483Ids 与表键一致', () => {
    expect(r8d1483Ids()).toEqual(Object.keys(R8D1483))
  })

  it('r8d1483Level / isR8D1483 一致', () => {
    for (const key of Object.keys(R8D1483)) expect(r8d1483Level(key)).toBe(r8d1483Of(key)!.level)
    const hit = Object.keys(R8D1483).find((k) => r8d1483Level(k) >= 3)!
    expect(isR8D1483(hit)).toBe(true)
    expect(isR8D1483('nope')).toBe(false)
  })

  it('r8d1483Line 含文字', () => {
    const key = Object.keys(R8D1483)[0]
    expect(r8d1483Line(key)).toContain(r8d1483Of(key)!.text)
  })
})
