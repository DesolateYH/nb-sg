import { describe, it, expect } from 'vitest'
import { R8D2266, r8d2266Of, r8d2266Line, r8d2266Level, isR8D2266, r8d2266Ids } from '../shared/social/npcR8d2266'

describe('NPC 自强态', () => {
  it('每人都有自强态记录', () => {
    for (const key of Object.keys(R8D2266)) {
      const v = r8d2266Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2266Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2266)[0]
    const v = r8d2266Of(key)!
    v.text = '污染'
    expect(r8d2266Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2266Of(bad)).toBeNull()
      expect(r8d2266Line(bad)).toBe('')
      expect(r8d2266Level(bad)).toBe(0)
      expect(isR8D2266(bad)).toBe(false)
    }
  })

  it('r8d2266Ids 与表键一致', () => {
    expect(r8d2266Ids()).toEqual(Object.keys(R8D2266))
  })

  it('r8d2266Level / isR8D2266 一致', () => {
    for (const key of Object.keys(R8D2266)) expect(r8d2266Level(key)).toBe(r8d2266Of(key)!.level)
    const hit = Object.keys(R8D2266).find((k) => r8d2266Level(k) >= 1)!
    expect(isR8D2266(hit)).toBe(true)
    expect(isR8D2266('nope')).toBe(false)
  })

  it('r8d2266Line 含文字', () => {
    const key = Object.keys(R8D2266)[0]
    expect(r8d2266Line(key)).toContain(r8d2266Of(key)!.text)
  })
})
