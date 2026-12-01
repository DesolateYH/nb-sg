import { describe, it, expect } from 'vitest'
import { R8D2884, r8d2884Of, r8d2884Line, r8d2884Level, isR8D2884, r8d2884Ids } from '../shared/social/npcR8d2884'

describe('NPC 朴素肃', () => {
  it('每人都有朴素肃记录', () => {
    for (const key of Object.keys(R8D2884)) {
      const v = r8d2884Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2884Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2884)[0]
    const v = r8d2884Of(key)!
    v.text = '污染'
    expect(r8d2884Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2884Of(bad)).toBeNull()
      expect(r8d2884Line(bad)).toBe('')
      expect(r8d2884Level(bad)).toBe(0)
      expect(isR8D2884(bad)).toBe(false)
    }
  })

  it('r8d2884Ids 与表键一致', () => {
    expect(r8d2884Ids()).toEqual(Object.keys(R8D2884))
  })

  it('r8d2884Level / isR8D2884 一致', () => {
    for (const key of Object.keys(R8D2884)) expect(r8d2884Level(key)).toBe(r8d2884Of(key)!.level)
    const hit = Object.keys(R8D2884).find((k) => r8d2884Level(k) >= 4)!
    expect(isR8D2884(hit)).toBe(true)
    expect(isR8D2884('nope')).toBe(false)
  })

  it('r8d2884Line 含文字', () => {
    const key = Object.keys(R8D2884)[0]
    expect(r8d2884Line(key)).toContain(r8d2884Of(key)!.text)
  })
})
