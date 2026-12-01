import { describe, it, expect } from 'vitest'
import { R8D2870, r8d2870Of, r8d2870Line, r8d2870Level, isR8D2870, r8d2870Ids } from '../shared/social/npcR8d2870'

describe('NPC 无畏肃', () => {
  it('每人都有无畏肃记录', () => {
    for (const key of Object.keys(R8D2870)) {
      const v = r8d2870Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2870Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2870)[0]
    const v = r8d2870Of(key)!
    v.text = '污染'
    expect(r8d2870Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2870Of(bad)).toBeNull()
      expect(r8d2870Line(bad)).toBe('')
      expect(r8d2870Level(bad)).toBe(0)
      expect(isR8D2870(bad)).toBe(false)
    }
  })

  it('r8d2870Ids 与表键一致', () => {
    expect(r8d2870Ids()).toEqual(Object.keys(R8D2870))
  })

  it('r8d2870Level / isR8D2870 一致', () => {
    for (const key of Object.keys(R8D2870)) expect(r8d2870Level(key)).toBe(r8d2870Of(key)!.level)
    const hit = Object.keys(R8D2870).find((k) => r8d2870Level(k) >= 5)!
    expect(isR8D2870(hit)).toBe(true)
    expect(isR8D2870('nope')).toBe(false)
  })

  it('r8d2870Line 含文字', () => {
    const key = Object.keys(R8D2870)[0]
    expect(r8d2870Line(key)).toContain(r8d2870Of(key)!.text)
  })
})
