import { describe, it, expect } from 'vitest'
import { R8D2802, r8d2802Of, r8d2802Line, r8d2802Level, isR8D2802, r8d2802Ids } from '../shared/social/npcR8d2802'

describe('NPC 睿智肃', () => {
  it('每人都有睿智肃记录', () => {
    for (const key of Object.keys(R8D2802)) {
      const v = r8d2802Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2802Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2802)[0]
    const v = r8d2802Of(key)!
    v.text = '污染'
    expect(r8d2802Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2802Of(bad)).toBeNull()
      expect(r8d2802Line(bad)).toBe('')
      expect(r8d2802Level(bad)).toBe(0)
      expect(isR8D2802(bad)).toBe(false)
    }
  })

  it('r8d2802Ids 与表键一致', () => {
    expect(r8d2802Ids()).toEqual(Object.keys(R8D2802))
  })

  it('r8d2802Level / isR8D2802 一致', () => {
    for (const key of Object.keys(R8D2802)) expect(r8d2802Level(key)).toBe(r8d2802Of(key)!.level)
    const hit = Object.keys(R8D2802).find((k) => r8d2802Level(k) >= 2)!
    expect(isR8D2802(hit)).toBe(true)
    expect(isR8D2802('nope')).toBe(false)
  })

  it('r8d2802Line 含文字', () => {
    const key = Object.keys(R8D2802)[0]
    expect(r8d2802Line(key)).toContain(r8d2802Of(key)!.text)
  })
})
