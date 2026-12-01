import { describe, it, expect } from 'vitest'
import { R8D2337, r8d2337Of, r8d2337Line, r8d2337Level, isR8D2337, r8d2337Ids } from '../shared/social/npcR8d2337'

describe('NPC 宽容魂', () => {
  it('每人都有宽容魂记录', () => {
    for (const key of Object.keys(R8D2337)) {
      const v = r8d2337Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2337Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2337)[0]
    const v = r8d2337Of(key)!
    v.text = '污染'
    expect(r8d2337Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2337Of(bad)).toBeNull()
      expect(r8d2337Line(bad)).toBe('')
      expect(r8d2337Level(bad)).toBe(0)
      expect(isR8D2337(bad)).toBe(false)
    }
  })

  it('r8d2337Ids 与表键一致', () => {
    expect(r8d2337Ids()).toEqual(Object.keys(R8D2337))
  })

  it('r8d2337Level / isR8D2337 一致', () => {
    for (const key of Object.keys(R8D2337)) expect(r8d2337Level(key)).toBe(r8d2337Of(key)!.level)
    const hit = Object.keys(R8D2337).find((k) => r8d2337Level(k) >= 2)!
    expect(isR8D2337(hit)).toBe(true)
    expect(isR8D2337('nope')).toBe(false)
  })

  it('r8d2337Line 含文字', () => {
    const key = Object.keys(R8D2337)[0]
    expect(r8d2337Line(key)).toContain(r8d2337Of(key)!.text)
  })
})
