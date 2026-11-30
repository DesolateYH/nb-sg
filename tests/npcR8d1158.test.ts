import { describe, it, expect } from 'vitest'
import { R8D1158, r8d1158Of, r8d1158Line, r8d1158Level, isR8D1158, r8d1158Ids } from '../shared/social/npcR8d1158'

describe('NPC 善良情', () => {
  it('每人都有善良情记录', () => {
    for (const key of Object.keys(R8D1158)) {
      const v = r8d1158Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1158Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1158)[0]
    const v = r8d1158Of(key)!
    v.text = '污染'
    expect(r8d1158Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1158Of(bad)).toBeNull()
      expect(r8d1158Line(bad)).toBe('')
      expect(r8d1158Level(bad)).toBe(0)
      expect(isR8D1158(bad)).toBe(false)
    }
  })

  it('r8d1158Ids 与表键一致', () => {
    expect(r8d1158Ids()).toEqual(Object.keys(R8D1158))
  })

  it('r8d1158Level / isR8D1158 一致', () => {
    for (const key of Object.keys(R8D1158)) expect(r8d1158Level(key)).toBe(r8d1158Of(key)!.level)
    const hit = Object.keys(R8D1158).find((k) => r8d1158Level(k) >= 3)!
    expect(isR8D1158(hit)).toBe(true)
    expect(isR8D1158('nope')).toBe(false)
  })

  it('r8d1158Line 含文字', () => {
    const key = Object.keys(R8D1158)[0]
    expect(r8d1158Line(key)).toContain(r8d1158Of(key)!.text)
  })
})
