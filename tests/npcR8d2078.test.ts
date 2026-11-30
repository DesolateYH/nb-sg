import { describe, it, expect } from 'vitest'
import { R8D2078, r8d2078Of, r8d2078Line, r8d2078Level, isR8D2078, r8d2078Ids } from '../shared/social/npcR8d2078'

describe('NPC 真诚风', () => {
  it('每人都有真诚风记录', () => {
    for (const key of Object.keys(R8D2078)) {
      const v = r8d2078Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2078Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2078)[0]
    const v = r8d2078Of(key)!
    v.text = '污染'
    expect(r8d2078Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2078Of(bad)).toBeNull()
      expect(r8d2078Line(bad)).toBe('')
      expect(r8d2078Level(bad)).toBe(0)
      expect(isR8D2078(bad)).toBe(false)
    }
  })

  it('r8d2078Ids 与表键一致', () => {
    expect(r8d2078Ids()).toEqual(Object.keys(R8D2078))
  })

  it('r8d2078Level / isR8D2078 一致', () => {
    for (const key of Object.keys(R8D2078)) expect(r8d2078Level(key)).toBe(r8d2078Of(key)!.level)
    const hit = Object.keys(R8D2078).find((k) => r8d2078Level(k) >= 3)!
    expect(isR8D2078(hit)).toBe(true)
    expect(isR8D2078('nope')).toBe(false)
  })

  it('r8d2078Line 含文字', () => {
    const key = Object.keys(R8D2078)[0]
    expect(r8d2078Line(key)).toContain(r8d2078Of(key)!.text)
  })
})
