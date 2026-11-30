import { describe, it, expect } from 'vitest'
import { R8D1810, r8d1810Of, r8d1810Line, r8d1810Level, isR8D1810, r8d1810Ids } from '../shared/social/npcR8d1810'

describe('NPC 冷静格', () => {
  it('每人都有冷静格记录', () => {
    for (const key of Object.keys(R8D1810)) {
      const v = r8d1810Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1810Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1810)[0]
    const v = r8d1810Of(key)!
    v.text = '污染'
    expect(r8d1810Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1810Of(bad)).toBeNull()
      expect(r8d1810Line(bad)).toBe('')
      expect(r8d1810Level(bad)).toBe(0)
      expect(isR8D1810(bad)).toBe(false)
    }
  })

  it('r8d1810Ids 与表键一致', () => {
    expect(r8d1810Ids()).toEqual(Object.keys(R8D1810))
  })

  it('r8d1810Level / isR8D1810 一致', () => {
    for (const key of Object.keys(R8D1810)) expect(r8d1810Level(key)).toBe(r8d1810Of(key)!.level)
    const hit = Object.keys(R8D1810).find((k) => r8d1810Level(k) >= 5)!
    expect(isR8D1810(hit)).toBe(true)
    expect(isR8D1810('nope')).toBe(false)
  })

  it('r8d1810Line 含文字', () => {
    const key = Object.keys(R8D1810)[0]
    expect(r8d1810Line(key)).toContain(r8d1810Of(key)!.text)
  })
})
