import { describe, it, expect } from 'vitest'
import { R8D2383, r8d2383Of, r8d2383Line, r8d2383Level, isR8D2383, r8d2383Ids } from '../shared/social/npcR8d2383'

describe('NPC 勤俭魂', () => {
  it('每人都有勤俭魂记录', () => {
    for (const key of Object.keys(R8D2383)) {
      const v = r8d2383Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2383Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2383)[0]
    const v = r8d2383Of(key)!
    v.text = '污染'
    expect(r8d2383Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2383Of(bad)).toBeNull()
      expect(r8d2383Line(bad)).toBe('')
      expect(r8d2383Level(bad)).toBe(0)
      expect(isR8D2383(bad)).toBe(false)
    }
  })

  it('r8d2383Ids 与表键一致', () => {
    expect(r8d2383Ids()).toEqual(Object.keys(R8D2383))
  })

  it('r8d2383Level / isR8D2383 一致', () => {
    for (const key of Object.keys(R8D2383)) expect(r8d2383Level(key)).toBe(r8d2383Of(key)!.level)
    const hit = Object.keys(R8D2383).find((k) => r8d2383Level(k) >= 3)!
    expect(isR8D2383(hit)).toBe(true)
    expect(isR8D2383('nope')).toBe(false)
  })

  it('r8d2383Line 含文字', () => {
    const key = Object.keys(R8D2383)[0]
    expect(r8d2383Line(key)).toContain(r8d2383Of(key)!.text)
  })
})
