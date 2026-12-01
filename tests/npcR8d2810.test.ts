import { describe, it, expect } from 'vitest'
import { R8D2810, r8d2810Of, r8d2810Line, r8d2810Level, isR8D2810, r8d2810Ids } from '../shared/social/npcR8d2810'

describe('NPC 冷静肃', () => {
  it('每人都有冷静肃记录', () => {
    for (const key of Object.keys(R8D2810)) {
      const v = r8d2810Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2810Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2810)[0]
    const v = r8d2810Of(key)!
    v.text = '污染'
    expect(r8d2810Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2810Of(bad)).toBeNull()
      expect(r8d2810Line(bad)).toBe('')
      expect(r8d2810Level(bad)).toBe(0)
      expect(isR8D2810(bad)).toBe(false)
    }
  })

  it('r8d2810Ids 与表键一致', () => {
    expect(r8d2810Ids()).toEqual(Object.keys(R8D2810))
  })

  it('r8d2810Level / isR8D2810 一致', () => {
    for (const key of Object.keys(R8D2810)) expect(r8d2810Level(key)).toBe(r8d2810Of(key)!.level)
    const hit = Object.keys(R8D2810).find((k) => r8d2810Level(k) >= 5)!
    expect(isR8D2810(hit)).toBe(true)
    expect(isR8D2810('nope')).toBe(false)
  })

  it('r8d2810Line 含文字', () => {
    const key = Object.keys(R8D2810)[0]
    expect(r8d2810Line(key)).toContain(r8d2810Of(key)!.text)
  })
})
