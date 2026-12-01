import { describe, it, expect } from 'vitest'
import { R8D2264, r8d2264Of, r8d2264Line, r8d2264Level, isR8D2264, r8d2264Ids } from '../shared/social/npcR8d2264'

describe('NPC 滑稽态', () => {
  it('每人都有滑稽态记录', () => {
    for (const key of Object.keys(R8D2264)) {
      const v = r8d2264Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2264Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2264)[0]
    const v = r8d2264Of(key)!
    v.text = '污染'
    expect(r8d2264Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2264Of(bad)).toBeNull()
      expect(r8d2264Line(bad)).toBe('')
      expect(r8d2264Level(bad)).toBe(0)
      expect(isR8D2264(bad)).toBe(false)
    }
  })

  it('r8d2264Ids 与表键一致', () => {
    expect(r8d2264Ids()).toEqual(Object.keys(R8D2264))
  })

  it('r8d2264Level / isR8D2264 一致', () => {
    for (const key of Object.keys(R8D2264)) expect(r8d2264Level(key)).toBe(r8d2264Of(key)!.level)
    const hit = Object.keys(R8D2264).find((k) => r8d2264Level(k) >= 4)!
    expect(isR8D2264(hit)).toBe(true)
    expect(isR8D2264('nope')).toBe(false)
  })

  it('r8d2264Line 含文字', () => {
    const key = Object.keys(R8D2264)[0]
    expect(r8d2264Line(key)).toContain(r8d2264Of(key)!.text)
  })
})
