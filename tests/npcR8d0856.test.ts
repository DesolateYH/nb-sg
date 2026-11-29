import { describe, it, expect } from 'vitest'
import { R8D0856, r8d0856Of, r8d0856Line, r8d0856Level, isR8D0856, r8d0856Ids } from '../shared/social/npcR8d0856'

describe('NPC 仁厚胆', () => {
  it('每人都有仁厚胆记录', () => {
    for (const key of Object.keys(R8D0856)) {
      const v = r8d0856Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0856Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0856)[0]
    const v = r8d0856Of(key)!
    v.text = '污染'
    expect(r8d0856Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0856Of(bad)).toBeNull()
      expect(r8d0856Line(bad)).toBe('')
      expect(r8d0856Level(bad)).toBe(0)
      expect(isR8D0856(bad)).toBe(false)
    }
  })

  it('r8d0856Ids 与表键一致', () => {
    expect(r8d0856Ids()).toEqual(Object.keys(R8D0856))
  })

  it('r8d0856Level / isR8D0856 一致', () => {
    for (const key of Object.keys(R8D0856)) expect(r8d0856Level(key)).toBe(r8d0856Of(key)!.level)
    const hit = Object.keys(R8D0856).find((k) => r8d0856Level(k) >= 1)!
    expect(isR8D0856(hit)).toBe(true)
    expect(isR8D0856('nope')).toBe(false)
  })

  it('r8d0856Line 含文字', () => {
    const key = Object.keys(R8D0856)[0]
    expect(r8d0856Line(key)).toContain(r8d0856Of(key)!.text)
  })
})
