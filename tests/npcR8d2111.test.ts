import { describe, it, expect } from 'vitest'
import { R8D2111, r8d2111Of, r8d2111Line, r8d2111Level, isR8D2111, r8d2111Ids } from '../shared/social/npcR8d2111'

describe('NPC 从容姿', () => {
  it('每人都有从容姿记录', () => {
    for (const key of Object.keys(R8D2111)) {
      const v = r8d2111Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2111Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2111)[0]
    const v = r8d2111Of(key)!
    v.text = '污染'
    expect(r8d2111Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2111Of(bad)).toBeNull()
      expect(r8d2111Line(bad)).toBe('')
      expect(r8d2111Level(bad)).toBe(0)
      expect(isR8D2111(bad)).toBe(false)
    }
  })

  it('r8d2111Ids 与表键一致', () => {
    expect(r8d2111Ids()).toEqual(Object.keys(R8D2111))
  })

  it('r8d2111Level / isR8D2111 一致', () => {
    for (const key of Object.keys(R8D2111)) expect(r8d2111Level(key)).toBe(r8d2111Of(key)!.level)
    const hit = Object.keys(R8D2111).find((k) => r8d2111Level(k) >= 1)!
    expect(isR8D2111(hit)).toBe(true)
    expect(isR8D2111('nope')).toBe(false)
  })

  it('r8d2111Line 含文字', () => {
    const key = Object.keys(R8D2111)[0]
    expect(r8d2111Line(key)).toContain(r8d2111Of(key)!.text)
  })
})
