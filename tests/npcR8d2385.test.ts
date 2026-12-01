import { describe, it, expect } from 'vitest'
import { R8D2385, r8d2385Of, r8d2385Line, r8d2385Level, isR8D2385, r8d2385Ids } from '../shared/social/npcR8d2385'

describe('NPC 节俭魂', () => {
  it('每人都有节俭魂记录', () => {
    for (const key of Object.keys(R8D2385)) {
      const v = r8d2385Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2385Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2385)[0]
    const v = r8d2385Of(key)!
    v.text = '污染'
    expect(r8d2385Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2385Of(bad)).toBeNull()
      expect(r8d2385Line(bad)).toBe('')
      expect(r8d2385Level(bad)).toBe(0)
      expect(isR8D2385(bad)).toBe(false)
    }
  })

  it('r8d2385Ids 与表键一致', () => {
    expect(r8d2385Ids()).toEqual(Object.keys(R8D2385))
  })

  it('r8d2385Level / isR8D2385 一致', () => {
    for (const key of Object.keys(R8D2385)) expect(r8d2385Level(key)).toBe(r8d2385Of(key)!.level)
    const hit = Object.keys(R8D2385).find((k) => r8d2385Level(k) >= 5)!
    expect(isR8D2385(hit)).toBe(true)
    expect(isR8D2385('nope')).toBe(false)
  })

  it('r8d2385Line 含文字', () => {
    const key = Object.keys(R8D2385)[0]
    expect(r8d2385Line(key)).toContain(r8d2385Of(key)!.text)
  })
})
