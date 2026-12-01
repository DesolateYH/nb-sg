import { describe, it, expect } from 'vitest'
import { R8D2833, r8d2833Of, r8d2833Line, r8d2833Level, isR8D2833, r8d2833Ids } from '../shared/social/npcR8d2833'

describe('NPC 开朗肃', () => {
  it('每人都有开朗肃记录', () => {
    for (const key of Object.keys(R8D2833)) {
      const v = r8d2833Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2833Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2833)[0]
    const v = r8d2833Of(key)!
    v.text = '污染'
    expect(r8d2833Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2833Of(bad)).toBeNull()
      expect(r8d2833Line(bad)).toBe('')
      expect(r8d2833Level(bad)).toBe(0)
      expect(isR8D2833(bad)).toBe(false)
    }
  })

  it('r8d2833Ids 与表键一致', () => {
    expect(r8d2833Ids()).toEqual(Object.keys(R8D2833))
  })

  it('r8d2833Level / isR8D2833 一致', () => {
    for (const key of Object.keys(R8D2833)) expect(r8d2833Level(key)).toBe(r8d2833Of(key)!.level)
    const hit = Object.keys(R8D2833).find((k) => r8d2833Level(k) >= 3)!
    expect(isR8D2833(hit)).toBe(true)
    expect(isR8D2833('nope')).toBe(false)
  })

  it('r8d2833Line 含文字', () => {
    const key = Object.keys(R8D2833)[0]
    expect(r8d2833Line(key)).toContain(r8d2833Of(key)!.text)
  })
})
