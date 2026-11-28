import { describe, it, expect } from 'vitest'
import { R8D0158, r8d0158Of, r8d0158Line, r8d0158Level, isR8D0158, r8d0158Ids } from '../shared/social/npcR8d0158'

describe('NPC 善良感', () => {
  it('每人都有善良感记录', () => {
    for (const key of Object.keys(R8D0158)) {
      const v = r8d0158Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0158Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0158)[0]
    const v = r8d0158Of(key)!
    v.text = '污染'
    expect(r8d0158Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0158Of(bad)).toBeNull()
      expect(r8d0158Line(bad)).toBe('')
      expect(r8d0158Level(bad)).toBe(0)
      expect(isR8D0158(bad)).toBe(false)
    }
  })

  it('r8d0158Ids 与表键一致', () => {
    expect(r8d0158Ids()).toEqual(Object.keys(R8D0158))
  })

  it('r8d0158Level / isR8D0158 一致', () => {
    for (const key of Object.keys(R8D0158)) expect(r8d0158Level(key)).toBe(r8d0158Of(key)!.level)
    const hit = Object.keys(R8D0158).find((k) => r8d0158Level(k) >= 3)!
    expect(isR8D0158(hit)).toBe(true)
    expect(isR8D0158('nope')).toBe(false)
  })

  it('r8d0158Line 含文字', () => {
    const key = Object.keys(R8D0158)[0]
    expect(r8d0158Line(key)).toContain(r8d0158Of(key)!.text)
  })
})
