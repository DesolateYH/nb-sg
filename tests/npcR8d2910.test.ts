import { describe, it, expect } from 'vitest'
import { R8D2910, r8d2910Of, r8d2910Line, r8d2910Level, isR8D2910, r8d2910Ids } from '../shared/social/npcR8d2910'

describe('NPC 冷静穆', () => {
  it('每人都有冷静穆记录', () => {
    for (const key of Object.keys(R8D2910)) {
      const v = r8d2910Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2910Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2910)[0]
    const v = r8d2910Of(key)!
    v.text = '污染'
    expect(r8d2910Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2910Of(bad)).toBeNull()
      expect(r8d2910Line(bad)).toBe('')
      expect(r8d2910Level(bad)).toBe(0)
      expect(isR8D2910(bad)).toBe(false)
    }
  })

  it('r8d2910Ids 与表键一致', () => {
    expect(r8d2910Ids()).toEqual(Object.keys(R8D2910))
  })

  it('r8d2910Level / isR8D2910 一致', () => {
    for (const key of Object.keys(R8D2910)) expect(r8d2910Level(key)).toBe(r8d2910Of(key)!.level)
    const hit = Object.keys(R8D2910).find((k) => r8d2910Level(k) >= 5)!
    expect(isR8D2910(hit)).toBe(true)
    expect(isR8D2910('nope')).toBe(false)
  })

  it('r8d2910Line 含文字', () => {
    const key = Object.keys(R8D2910)[0]
    expect(r8d2910Line(key)).toContain(r8d2910Of(key)!.text)
  })
})
