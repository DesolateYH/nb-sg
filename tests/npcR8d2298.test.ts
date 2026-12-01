import { describe, it, expect } from 'vitest'
import { R8D2298, r8d2298Of, r8d2298Line, r8d2298Level, isR8D2298, r8d2298Ids } from '../shared/social/npcR8d2298'

describe('NPC 毅力态', () => {
  it('每人都有毅力态记录', () => {
    for (const key of Object.keys(R8D2298)) {
      const v = r8d2298Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2298Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2298)[0]
    const v = r8d2298Of(key)!
    v.text = '污染'
    expect(r8d2298Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2298Of(bad)).toBeNull()
      expect(r8d2298Line(bad)).toBe('')
      expect(r8d2298Level(bad)).toBe(0)
      expect(isR8D2298(bad)).toBe(false)
    }
  })

  it('r8d2298Ids 与表键一致', () => {
    expect(r8d2298Ids()).toEqual(Object.keys(R8D2298))
  })

  it('r8d2298Level / isR8D2298 一致', () => {
    for (const key of Object.keys(R8D2298)) expect(r8d2298Level(key)).toBe(r8d2298Of(key)!.level)
    const hit = Object.keys(R8D2298).find((k) => r8d2298Level(k) >= 3)!
    expect(isR8D2298(hit)).toBe(true)
    expect(isR8D2298('nope')).toBe(false)
  })

  it('r8d2298Line 含文字', () => {
    const key = Object.keys(R8D2298)[0]
    expect(r8d2298Line(key)).toContain(r8d2298Of(key)!.text)
  })
})
