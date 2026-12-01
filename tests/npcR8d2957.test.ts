import { describe, it, expect } from 'vitest'
import { R8D2957, r8d2957Of, r8d2957Line, r8d2957Level, isR8D2957, r8d2957Ids } from '../shared/social/npcR8d2957'

describe('NPC 慈悲穆', () => {
  it('每人都有慈悲穆记录', () => {
    for (const key of Object.keys(R8D2957)) {
      const v = r8d2957Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2957Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2957)[0]
    const v = r8d2957Of(key)!
    v.text = '污染'
    expect(r8d2957Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2957Of(bad)).toBeNull()
      expect(r8d2957Line(bad)).toBe('')
      expect(r8d2957Level(bad)).toBe(0)
      expect(isR8D2957(bad)).toBe(false)
    }
  })

  it('r8d2957Ids 与表键一致', () => {
    expect(r8d2957Ids()).toEqual(Object.keys(R8D2957))
  })

  it('r8d2957Level / isR8D2957 一致', () => {
    for (const key of Object.keys(R8D2957)) expect(r8d2957Level(key)).toBe(r8d2957Of(key)!.level)
    const hit = Object.keys(R8D2957).find((k) => r8d2957Level(k) >= 2)!
    expect(isR8D2957(hit)).toBe(true)
    expect(isR8D2957('nope')).toBe(false)
  })

  it('r8d2957Line 含文字', () => {
    const key = Object.keys(R8D2957)[0]
    expect(r8d2957Line(key)).toContain(r8d2957Of(key)!.text)
  })
})
