import { describe, it, expect } from 'vitest'
import { R8D1078, r8d1078Of, r8d1078Line, r8d1078Level, isR8D1078, r8d1078Ids } from '../shared/social/npcR8d1078'

describe('NPC 真诚志', () => {
  it('每人都有真诚志记录', () => {
    for (const key of Object.keys(R8D1078)) {
      const v = r8d1078Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1078Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1078)[0]
    const v = r8d1078Of(key)!
    v.text = '污染'
    expect(r8d1078Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1078Of(bad)).toBeNull()
      expect(r8d1078Line(bad)).toBe('')
      expect(r8d1078Level(bad)).toBe(0)
      expect(isR8D1078(bad)).toBe(false)
    }
  })

  it('r8d1078Ids 与表键一致', () => {
    expect(r8d1078Ids()).toEqual(Object.keys(R8D1078))
  })

  it('r8d1078Level / isR8D1078 一致', () => {
    for (const key of Object.keys(R8D1078)) expect(r8d1078Level(key)).toBe(r8d1078Of(key)!.level)
    const hit = Object.keys(R8D1078).find((k) => r8d1078Level(k) >= 3)!
    expect(isR8D1078(hit)).toBe(true)
    expect(isR8D1078('nope')).toBe(false)
  })

  it('r8d1078Line 含文字', () => {
    const key = Object.keys(R8D1078)[0]
    expect(r8d1078Line(key)).toContain(r8d1078Of(key)!.text)
  })
})
