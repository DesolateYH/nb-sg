import { describe, it, expect } from 'vitest'
import { R8D2827, r8d2827Of, r8d2827Line, r8d2827Level, isR8D2827, r8d2827Ids } from '../shared/social/npcR8d2827'

describe('NPC 稳重肃', () => {
  it('每人都有稳重肃记录', () => {
    for (const key of Object.keys(R8D2827)) {
      const v = r8d2827Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2827Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2827)[0]
    const v = r8d2827Of(key)!
    v.text = '污染'
    expect(r8d2827Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2827Of(bad)).toBeNull()
      expect(r8d2827Line(bad)).toBe('')
      expect(r8d2827Level(bad)).toBe(0)
      expect(isR8D2827(bad)).toBe(false)
    }
  })

  it('r8d2827Ids 与表键一致', () => {
    expect(r8d2827Ids()).toEqual(Object.keys(R8D2827))
  })

  it('r8d2827Level / isR8D2827 一致', () => {
    for (const key of Object.keys(R8D2827)) expect(r8d2827Level(key)).toBe(r8d2827Of(key)!.level)
    const hit = Object.keys(R8D2827).find((k) => r8d2827Level(k) >= 2)!
    expect(isR8D2827(hit)).toBe(true)
    expect(isR8D2827('nope')).toBe(false)
  })

  it('r8d2827Line 含文字', () => {
    const key = Object.keys(R8D2827)[0]
    expect(r8d2827Line(key)).toContain(r8d2827Of(key)!.text)
  })
})
