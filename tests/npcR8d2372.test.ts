import { describe, it, expect } from 'vitest'
import { R8D2372, r8d2372Of, r8d2372Line, r8d2372Level, isR8D2372, r8d2372Ids } from '../shared/social/npcR8d2372'

describe('NPC 豪爽魂', () => {
  it('每人都有豪爽魂记录', () => {
    for (const key of Object.keys(R8D2372)) {
      const v = r8d2372Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2372Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2372)[0]
    const v = r8d2372Of(key)!
    v.text = '污染'
    expect(r8d2372Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2372Of(bad)).toBeNull()
      expect(r8d2372Line(bad)).toBe('')
      expect(r8d2372Level(bad)).toBe(0)
      expect(isR8D2372(bad)).toBe(false)
    }
  })

  it('r8d2372Ids 与表键一致', () => {
    expect(r8d2372Ids()).toEqual(Object.keys(R8D2372))
  })

  it('r8d2372Level / isR8D2372 一致', () => {
    for (const key of Object.keys(R8D2372)) expect(r8d2372Level(key)).toBe(r8d2372Of(key)!.level)
    const hit = Object.keys(R8D2372).find((k) => r8d2372Level(k) >= 2)!
    expect(isR8D2372(hit)).toBe(true)
    expect(isR8D2372('nope')).toBe(false)
  })

  it('r8d2372Line 含文字', () => {
    const key = Object.keys(R8D2372)[0]
    expect(r8d2372Line(key)).toContain(r8d2372Of(key)!.text)
  })
})
