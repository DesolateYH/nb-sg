import { describe, it, expect } from 'vitest'
import { R8D1884, r8d1884Of, r8d1884Line, r8d1884Level, isR8D1884, r8d1884Ids } from '../shared/social/npcR8d1884'

describe('NPC 朴素格', () => {
  it('每人都有朴素格记录', () => {
    for (const key of Object.keys(R8D1884)) {
      const v = r8d1884Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1884Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1884)[0]
    const v = r8d1884Of(key)!
    v.text = '污染'
    expect(r8d1884Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1884Of(bad)).toBeNull()
      expect(r8d1884Line(bad)).toBe('')
      expect(r8d1884Level(bad)).toBe(0)
      expect(isR8D1884(bad)).toBe(false)
    }
  })

  it('r8d1884Ids 与表键一致', () => {
    expect(r8d1884Ids()).toEqual(Object.keys(R8D1884))
  })

  it('r8d1884Level / isR8D1884 一致', () => {
    for (const key of Object.keys(R8D1884)) expect(r8d1884Level(key)).toBe(r8d1884Of(key)!.level)
    const hit = Object.keys(R8D1884).find((k) => r8d1884Level(k) >= 4)!
    expect(isR8D1884(hit)).toBe(true)
    expect(isR8D1884('nope')).toBe(false)
  })

  it('r8d1884Line 含文字', () => {
    const key = Object.keys(R8D1884)[0]
    expect(r8d1884Line(key)).toContain(r8d1884Of(key)!.text)
  })
})
