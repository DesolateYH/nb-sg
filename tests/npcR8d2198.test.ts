import { describe, it, expect } from 'vitest'
import { R8D2198, r8d2198Of, r8d2198Line, r8d2198Level, isR8D2198, r8d2198Ids } from '../shared/social/npcR8d2198'

describe('NPC 毅力姿', () => {
  it('每人都有毅力姿记录', () => {
    for (const key of Object.keys(R8D2198)) {
      const v = r8d2198Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2198Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2198)[0]
    const v = r8d2198Of(key)!
    v.text = '污染'
    expect(r8d2198Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2198Of(bad)).toBeNull()
      expect(r8d2198Line(bad)).toBe('')
      expect(r8d2198Level(bad)).toBe(0)
      expect(isR8D2198(bad)).toBe(false)
    }
  })

  it('r8d2198Ids 与表键一致', () => {
    expect(r8d2198Ids()).toEqual(Object.keys(R8D2198))
  })

  it('r8d2198Level / isR8D2198 一致', () => {
    for (const key of Object.keys(R8D2198)) expect(r8d2198Level(key)).toBe(r8d2198Of(key)!.level)
    const hit = Object.keys(R8D2198).find((k) => r8d2198Level(k) >= 3)!
    expect(isR8D2198(hit)).toBe(true)
    expect(isR8D2198('nope')).toBe(false)
  })

  it('r8d2198Line 含文字', () => {
    const key = Object.keys(R8D2198)[0]
    expect(r8d2198Line(key)).toContain(r8d2198Of(key)!.text)
  })
})
