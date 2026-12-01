import { describe, it, expect } from 'vitest'
import { R8D2765, r8d2765Of, r8d2765Line, r8d2765Level, isR8D2765, r8d2765Ids } from '../shared/social/npcR8d2765'

describe('NPC 自信朗', () => {
  it('每人都有自信朗记录', () => {
    for (const key of Object.keys(R8D2765)) {
      const v = r8d2765Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2765Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2765)[0]
    const v = r8d2765Of(key)!
    v.text = '污染'
    expect(r8d2765Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2765Of(bad)).toBeNull()
      expect(r8d2765Line(bad)).toBe('')
      expect(r8d2765Level(bad)).toBe(0)
      expect(isR8D2765(bad)).toBe(false)
    }
  })

  it('r8d2765Ids 与表键一致', () => {
    expect(r8d2765Ids()).toEqual(Object.keys(R8D2765))
  })

  it('r8d2765Level / isR8D2765 一致', () => {
    for (const key of Object.keys(R8D2765)) expect(r8d2765Level(key)).toBe(r8d2765Of(key)!.level)
    const hit = Object.keys(R8D2765).find((k) => r8d2765Level(k) >= 5)!
    expect(isR8D2765(hit)).toBe(true)
    expect(isR8D2765('nope')).toBe(false)
  })

  it('r8d2765Line 含文字', () => {
    const key = Object.keys(R8D2765)[0]
    expect(r8d2765Line(key)).toContain(r8d2765Of(key)!.text)
  })
})
