import { describe, it, expect } from 'vitest'
import { R8D0019, r8d0019Of, r8d0019Line, r8d0019Level, isR8D0019, r8d0019Ids } from '../shared/social/npcR8d0019'

describe('NPC 勤快度', () => {
  it('每人都有勤快度记录', () => {
    for (const key of Object.keys(R8D0019)) {
      const v = r8d0019Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0019Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0019)[0]
    const v = r8d0019Of(key)!
    v.text = '污染'
    expect(r8d0019Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0019Of(bad)).toBeNull()
      expect(r8d0019Line(bad)).toBe('')
      expect(r8d0019Level(bad)).toBe(0)
      expect(isR8D0019(bad)).toBe(false)
    }
  })

  it('r8d0019Ids 与表键一致', () => {
    expect(r8d0019Ids()).toEqual(Object.keys(R8D0019))
  })

  it('r8d0019Level / isR8D0019 一致', () => {
    for (const key of Object.keys(R8D0019)) expect(r8d0019Level(key)).toBe(r8d0019Of(key)!.level)
    const hit = Object.keys(R8D0019).find((k) => r8d0019Level(k) >= 4)!
    expect(isR8D0019(hit)).toBe(true)
    expect(isR8D0019('nope')).toBe(false)
  })

  it('r8d0019Line 含文字', () => {
    const key = Object.keys(R8D0019)[0]
    expect(r8d0019Line(key)).toContain(r8d0019Of(key)!.text)
  })
})
