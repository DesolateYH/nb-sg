import { describe, it, expect } from 'vitest'
import { R8D1610, r8d1610Of, r8d1610Line, r8d1610Level, isR8D1610, r8d1610Ids } from '../shared/social/npcR8d1610'

describe('NPC 冷静识', () => {
  it('每人都有冷静识记录', () => {
    for (const key of Object.keys(R8D1610)) {
      const v = r8d1610Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1610Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1610)[0]
    const v = r8d1610Of(key)!
    v.text = '污染'
    expect(r8d1610Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1610Of(bad)).toBeNull()
      expect(r8d1610Line(bad)).toBe('')
      expect(r8d1610Level(bad)).toBe(0)
      expect(isR8D1610(bad)).toBe(false)
    }
  })

  it('r8d1610Ids 与表键一致', () => {
    expect(r8d1610Ids()).toEqual(Object.keys(R8D1610))
  })

  it('r8d1610Level / isR8D1610 一致', () => {
    for (const key of Object.keys(R8D1610)) expect(r8d1610Level(key)).toBe(r8d1610Of(key)!.level)
    const hit = Object.keys(R8D1610).find((k) => r8d1610Level(k) >= 5)!
    expect(isR8D1610(hit)).toBe(true)
    expect(isR8D1610('nope')).toBe(false)
  })

  it('r8d1610Line 含文字', () => {
    const key = Object.keys(R8D1610)[0]
    expect(r8d1610Line(key)).toContain(r8d1610Of(key)!.text)
  })
})
