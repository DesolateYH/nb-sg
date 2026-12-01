import { describe, it, expect } from 'vitest'
import { R8D2350, r8d2350Of, r8d2350Line, r8d2350Level, isR8D2350, r8d2350Ids } from '../shared/social/npcR8d2350'

describe('NPC 世故魂', () => {
  it('每人都有世故魂记录', () => {
    for (const key of Object.keys(R8D2350)) {
      const v = r8d2350Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2350Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2350)[0]
    const v = r8d2350Of(key)!
    v.text = '污染'
    expect(r8d2350Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2350Of(bad)).toBeNull()
      expect(r8d2350Line(bad)).toBe('')
      expect(r8d2350Level(bad)).toBe(0)
      expect(isR8D2350(bad)).toBe(false)
    }
  })

  it('r8d2350Ids 与表键一致', () => {
    expect(r8d2350Ids()).toEqual(Object.keys(R8D2350))
  })

  it('r8d2350Level / isR8D2350 一致', () => {
    for (const key of Object.keys(R8D2350)) expect(r8d2350Level(key)).toBe(r8d2350Of(key)!.level)
    const hit = Object.keys(R8D2350).find((k) => r8d2350Level(k) >= 5)!
    expect(isR8D2350(hit)).toBe(true)
    expect(isR8D2350('nope')).toBe(false)
  })

  it('r8d2350Line 含文字', () => {
    const key = Object.keys(R8D2350)[0]
    expect(r8d2350Line(key)).toContain(r8d2350Of(key)!.text)
  })
})
