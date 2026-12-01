import { describe, it, expect } from 'vitest'
import { R8D2637, r8d2637Of, r8d2637Line, r8d2637Level, isR8D2637, r8d2637Ids } from '../shared/social/npcR8d2637'

describe('NPC 宽容韧', () => {
  it('每人都有宽容韧记录', () => {
    for (const key of Object.keys(R8D2637)) {
      const v = r8d2637Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2637Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2637)[0]
    const v = r8d2637Of(key)!
    v.text = '污染'
    expect(r8d2637Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2637Of(bad)).toBeNull()
      expect(r8d2637Line(bad)).toBe('')
      expect(r8d2637Level(bad)).toBe(0)
      expect(isR8D2637(bad)).toBe(false)
    }
  })

  it('r8d2637Ids 与表键一致', () => {
    expect(r8d2637Ids()).toEqual(Object.keys(R8D2637))
  })

  it('r8d2637Level / isR8D2637 一致', () => {
    for (const key of Object.keys(R8D2637)) expect(r8d2637Level(key)).toBe(r8d2637Of(key)!.level)
    const hit = Object.keys(R8D2637).find((k) => r8d2637Level(k) >= 2)!
    expect(isR8D2637(hit)).toBe(true)
    expect(isR8D2637('nope')).toBe(false)
  })

  it('r8d2637Line 含文字', () => {
    const key = Object.keys(R8D2637)[0]
    expect(r8d2637Line(key)).toContain(r8d2637Of(key)!.text)
  })
})
