import { describe, it, expect } from 'vitest'
import { R8D1856, r8d1856Of, r8d1856Line, r8d1856Level, isR8D1856, r8d1856Ids } from '../shared/social/npcR8d1856'

describe('NPC 仁厚格', () => {
  it('每人都有仁厚格记录', () => {
    for (const key of Object.keys(R8D1856)) {
      const v = r8d1856Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1856Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1856)[0]
    const v = r8d1856Of(key)!
    v.text = '污染'
    expect(r8d1856Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1856Of(bad)).toBeNull()
      expect(r8d1856Line(bad)).toBe('')
      expect(r8d1856Level(bad)).toBe(0)
      expect(isR8D1856(bad)).toBe(false)
    }
  })

  it('r8d1856Ids 与表键一致', () => {
    expect(r8d1856Ids()).toEqual(Object.keys(R8D1856))
  })

  it('r8d1856Level / isR8D1856 一致', () => {
    for (const key of Object.keys(R8D1856)) expect(r8d1856Level(key)).toBe(r8d1856Of(key)!.level)
    const hit = Object.keys(R8D1856).find((k) => r8d1856Level(k) >= 1)!
    expect(isR8D1856(hit)).toBe(true)
    expect(isR8D1856('nope')).toBe(false)
  })

  it('r8d1856Line 含文字', () => {
    const key = Object.keys(R8D1856)[0]
    expect(r8d1856Line(key)).toContain(r8d1856Of(key)!.text)
  })
})
