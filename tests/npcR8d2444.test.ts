import { describe, it, expect } from 'vitest'
import { R8D2444, r8d2444Of, r8d2444Line, r8d2444Level, isR8D2444, r8d2444Ids } from '../shared/social/npcR8d2444'

describe('NPC 小心魄', () => {
  it('每人都有小心魄记录', () => {
    for (const key of Object.keys(R8D2444)) {
      const v = r8d2444Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2444Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2444)[0]
    const v = r8d2444Of(key)!
    v.text = '污染'
    expect(r8d2444Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2444Of(bad)).toBeNull()
      expect(r8d2444Line(bad)).toBe('')
      expect(r8d2444Level(bad)).toBe(0)
      expect(isR8D2444(bad)).toBe(false)
    }
  })

  it('r8d2444Ids 与表键一致', () => {
    expect(r8d2444Ids()).toEqual(Object.keys(R8D2444))
  })

  it('r8d2444Level / isR8D2444 一致', () => {
    for (const key of Object.keys(R8D2444)) expect(r8d2444Level(key)).toBe(r8d2444Of(key)!.level)
    const hit = Object.keys(R8D2444).find((k) => r8d2444Level(k) >= 4)!
    expect(isR8D2444(hit)).toBe(true)
    expect(isR8D2444('nope')).toBe(false)
  })

  it('r8d2444Line 含文字', () => {
    const key = Object.keys(R8D2444)[0]
    expect(r8d2444Line(key)).toContain(r8d2444Of(key)!.text)
  })
})
