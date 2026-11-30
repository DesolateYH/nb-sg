import { describe, it, expect } from 'vitest'
import { R8D1572, r8d1572Of, r8d1572Line, r8d1572Level, isR8D1572, r8d1572Ids } from '../shared/social/npcR8d1572'

describe('NPC 豪爽见', () => {
  it('每人都有豪爽见记录', () => {
    for (const key of Object.keys(R8D1572)) {
      const v = r8d1572Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1572Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1572)[0]
    const v = r8d1572Of(key)!
    v.text = '污染'
    expect(r8d1572Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1572Of(bad)).toBeNull()
      expect(r8d1572Line(bad)).toBe('')
      expect(r8d1572Level(bad)).toBe(0)
      expect(isR8D1572(bad)).toBe(false)
    }
  })

  it('r8d1572Ids 与表键一致', () => {
    expect(r8d1572Ids()).toEqual(Object.keys(R8D1572))
  })

  it('r8d1572Level / isR8D1572 一致', () => {
    for (const key of Object.keys(R8D1572)) expect(r8d1572Level(key)).toBe(r8d1572Of(key)!.level)
    const hit = Object.keys(R8D1572).find((k) => r8d1572Level(k) >= 2)!
    expect(isR8D1572(hit)).toBe(true)
    expect(isR8D1572('nope')).toBe(false)
  })

  it('r8d1572Line 含文字', () => {
    const key = Object.keys(R8D1572)[0]
    expect(r8d1572Line(key)).toContain(r8d1572Of(key)!.text)
  })
})
