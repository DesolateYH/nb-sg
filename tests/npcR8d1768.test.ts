import { describe, it, expect } from 'vitest'
import { R8D1768, r8d1768Of, r8d1768Line, r8d1768Level, isR8D1768, r8d1768Ids } from '../shared/social/npcR8d1768'

describe('NPC 勇猛品', () => {
  it('每人都有勇猛品记录', () => {
    for (const key of Object.keys(R8D1768)) {
      const v = r8d1768Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1768Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1768)[0]
    const v = r8d1768Of(key)!
    v.text = '污染'
    expect(r8d1768Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1768Of(bad)).toBeNull()
      expect(r8d1768Line(bad)).toBe('')
      expect(r8d1768Level(bad)).toBe(0)
      expect(isR8D1768(bad)).toBe(false)
    }
  })

  it('r8d1768Ids 与表键一致', () => {
    expect(r8d1768Ids()).toEqual(Object.keys(R8D1768))
  })

  it('r8d1768Level / isR8D1768 一致', () => {
    for (const key of Object.keys(R8D1768)) expect(r8d1768Level(key)).toBe(r8d1768Of(key)!.level)
    const hit = Object.keys(R8D1768).find((k) => r8d1768Level(k) >= 3)!
    expect(isR8D1768(hit)).toBe(true)
    expect(isR8D1768('nope')).toBe(false)
  })

  it('r8d1768Line 含文字', () => {
    const key = Object.keys(R8D1768)[0]
    expect(r8d1768Line(key)).toContain(r8d1768Of(key)!.text)
  })
})
