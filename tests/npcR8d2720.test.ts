import { describe, it, expect } from 'vitest'
import { R8D2720, r8d2720Of, r8d2720Line, r8d2720Level, isR8D2720, r8d2720Ids } from '../shared/social/npcR8d2720'

describe('NPC 刻苦朗', () => {
  it('每人都有刻苦朗记录', () => {
    for (const key of Object.keys(R8D2720)) {
      const v = r8d2720Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2720Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2720)[0]
    const v = r8d2720Of(key)!
    v.text = '污染'
    expect(r8d2720Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2720Of(bad)).toBeNull()
      expect(r8d2720Line(bad)).toBe('')
      expect(r8d2720Level(bad)).toBe(0)
      expect(isR8D2720(bad)).toBe(false)
    }
  })

  it('r8d2720Ids 与表键一致', () => {
    expect(r8d2720Ids()).toEqual(Object.keys(R8D2720))
  })

  it('r8d2720Level / isR8D2720 一致', () => {
    for (const key of Object.keys(R8D2720)) expect(r8d2720Level(key)).toBe(r8d2720Of(key)!.level)
    const hit = Object.keys(R8D2720).find((k) => r8d2720Level(k) >= 5)!
    expect(isR8D2720(hit)).toBe(true)
    expect(isR8D2720('nope')).toBe(false)
  })

  it('r8d2720Line 含文字', () => {
    const key = Object.keys(R8D2720)[0]
    expect(r8d2720Line(key)).toContain(r8d2720Of(key)!.text)
  })
})
