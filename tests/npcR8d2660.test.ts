import { describe, it, expect } from 'vitest'
import { R8D2660, r8d2660Of, r8d2660Line, r8d2660Level, isR8D2660, r8d2660Ids } from '../shared/social/npcR8d2660'

describe('NPC 朴实韧', () => {
  it('每人都有朴实韧记录', () => {
    for (const key of Object.keys(R8D2660)) {
      const v = r8d2660Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2660Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2660)[0]
    const v = r8d2660Of(key)!
    v.text = '污染'
    expect(r8d2660Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2660Of(bad)).toBeNull()
      expect(r8d2660Line(bad)).toBe('')
      expect(r8d2660Level(bad)).toBe(0)
      expect(isR8D2660(bad)).toBe(false)
    }
  })

  it('r8d2660Ids 与表键一致', () => {
    expect(r8d2660Ids()).toEqual(Object.keys(R8D2660))
  })

  it('r8d2660Level / isR8D2660 一致', () => {
    for (const key of Object.keys(R8D2660)) expect(r8d2660Level(key)).toBe(r8d2660Of(key)!.level)
    const hit = Object.keys(R8D2660).find((k) => r8d2660Level(k) >= 5)!
    expect(isR8D2660(hit)).toBe(true)
    expect(isR8D2660('nope')).toBe(false)
  })

  it('r8d2660Line 含文字', () => {
    const key = Object.keys(R8D2660)[0]
    expect(r8d2660Line(key)).toContain(r8d2660Of(key)!.text)
  })
})
