import { describe, it, expect } from 'vitest'
import { R8D0264, r8d0264Of, r8d0264Line, r8d0264Level, isR8D0264, r8d0264Ids } from '../shared/social/npcR8d0264'

describe('NPC 滑稽性', () => {
  it('每人都有滑稽性记录', () => {
    for (const key of Object.keys(R8D0264)) {
      const v = r8d0264Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0264Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0264)[0]
    const v = r8d0264Of(key)!
    v.text = '污染'
    expect(r8d0264Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0264Of(bad)).toBeNull()
      expect(r8d0264Line(bad)).toBe('')
      expect(r8d0264Level(bad)).toBe(0)
      expect(isR8D0264(bad)).toBe(false)
    }
  })

  it('r8d0264Ids 与表键一致', () => {
    expect(r8d0264Ids()).toEqual(Object.keys(R8D0264))
  })

  it('r8d0264Level / isR8D0264 一致', () => {
    for (const key of Object.keys(R8D0264)) expect(r8d0264Level(key)).toBe(r8d0264Of(key)!.level)
    const hit = Object.keys(R8D0264).find((k) => r8d0264Level(k) >= 4)!
    expect(isR8D0264(hit)).toBe(true)
    expect(isR8D0264('nope')).toBe(false)
  })

  it('r8d0264Line 含文字', () => {
    const key = Object.keys(R8D0264)[0]
    expect(r8d0264Line(key)).toContain(r8d0264Of(key)!.text)
  })
})
