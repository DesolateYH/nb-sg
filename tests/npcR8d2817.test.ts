import { describe, it, expect } from 'vitest'
import { R8D2817, r8d2817Of, r8d2817Line, r8d2817Level, isR8D2817, r8d2817Ids } from '../shared/social/npcR8d2817'

describe('NPC 执着肃', () => {
  it('每人都有执着肃记录', () => {
    for (const key of Object.keys(R8D2817)) {
      const v = r8d2817Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2817Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2817)[0]
    const v = r8d2817Of(key)!
    v.text = '污染'
    expect(r8d2817Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2817Of(bad)).toBeNull()
      expect(r8d2817Line(bad)).toBe('')
      expect(r8d2817Level(bad)).toBe(0)
      expect(isR8D2817(bad)).toBe(false)
    }
  })

  it('r8d2817Ids 与表键一致', () => {
    expect(r8d2817Ids()).toEqual(Object.keys(R8D2817))
  })

  it('r8d2817Level / isR8D2817 一致', () => {
    for (const key of Object.keys(R8D2817)) expect(r8d2817Level(key)).toBe(r8d2817Of(key)!.level)
    const hit = Object.keys(R8D2817).find((k) => r8d2817Level(k) >= 2)!
    expect(isR8D2817(hit)).toBe(true)
    expect(isR8D2817('nope')).toBe(false)
  })

  it('r8d2817Line 含文字', () => {
    const key = Object.keys(R8D2817)[0]
    expect(r8d2817Line(key)).toContain(r8d2817Of(key)!.text)
  })
})
