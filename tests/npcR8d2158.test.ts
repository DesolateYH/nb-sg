import { describe, it, expect } from 'vitest'
import { R8D2158, r8d2158Of, r8d2158Line, r8d2158Level, isR8D2158, r8d2158Ids } from '../shared/social/npcR8d2158'

describe('NPC 善良姿', () => {
  it('每人都有善良姿记录', () => {
    for (const key of Object.keys(R8D2158)) {
      const v = r8d2158Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2158Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2158)[0]
    const v = r8d2158Of(key)!
    v.text = '污染'
    expect(r8d2158Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2158Of(bad)).toBeNull()
      expect(r8d2158Line(bad)).toBe('')
      expect(r8d2158Level(bad)).toBe(0)
      expect(isR8D2158(bad)).toBe(false)
    }
  })

  it('r8d2158Ids 与表键一致', () => {
    expect(r8d2158Ids()).toEqual(Object.keys(R8D2158))
  })

  it('r8d2158Level / isR8D2158 一致', () => {
    for (const key of Object.keys(R8D2158)) expect(r8d2158Level(key)).toBe(r8d2158Of(key)!.level)
    const hit = Object.keys(R8D2158).find((k) => r8d2158Level(k) >= 3)!
    expect(isR8D2158(hit)).toBe(true)
    expect(isR8D2158('nope')).toBe(false)
  })

  it('r8d2158Line 含文字', () => {
    const key = Object.keys(R8D2158)[0]
    expect(r8d2158Line(key)).toContain(r8d2158Of(key)!.text)
  })
})
