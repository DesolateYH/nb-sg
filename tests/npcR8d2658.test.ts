import { describe, it, expect } from 'vitest'
import { R8D2658, r8d2658Of, r8d2658Line, r8d2658Level, isR8D2658, r8d2658Ids } from '../shared/social/npcR8d2658'

describe('NPC 善良韧', () => {
  it('每人都有善良韧记录', () => {
    for (const key of Object.keys(R8D2658)) {
      const v = r8d2658Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2658Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2658)[0]
    const v = r8d2658Of(key)!
    v.text = '污染'
    expect(r8d2658Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2658Of(bad)).toBeNull()
      expect(r8d2658Line(bad)).toBe('')
      expect(r8d2658Level(bad)).toBe(0)
      expect(isR8D2658(bad)).toBe(false)
    }
  })

  it('r8d2658Ids 与表键一致', () => {
    expect(r8d2658Ids()).toEqual(Object.keys(R8D2658))
  })

  it('r8d2658Level / isR8D2658 一致', () => {
    for (const key of Object.keys(R8D2658)) expect(r8d2658Level(key)).toBe(r8d2658Of(key)!.level)
    const hit = Object.keys(R8D2658).find((k) => r8d2658Level(k) >= 3)!
    expect(isR8D2658(hit)).toBe(true)
    expect(isR8D2658('nope')).toBe(false)
  })

  it('r8d2658Line 含文字', () => {
    const key = Object.keys(R8D2658)[0]
    expect(r8d2658Line(key)).toContain(r8d2658Of(key)!.text)
  })
})
