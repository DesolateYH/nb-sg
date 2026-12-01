import { describe, it, expect } from 'vitest'
import { R8D2610, r8d2610Of, r8d2610Line, r8d2610Level, isR8D2610, r8d2610Ids } from '../shared/social/npcR8d2610'

describe('NPC 冷静韧', () => {
  it('每人都有冷静韧记录', () => {
    for (const key of Object.keys(R8D2610)) {
      const v = r8d2610Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2610Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2610)[0]
    const v = r8d2610Of(key)!
    v.text = '污染'
    expect(r8d2610Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2610Of(bad)).toBeNull()
      expect(r8d2610Line(bad)).toBe('')
      expect(r8d2610Level(bad)).toBe(0)
      expect(isR8D2610(bad)).toBe(false)
    }
  })

  it('r8d2610Ids 与表键一致', () => {
    expect(r8d2610Ids()).toEqual(Object.keys(R8D2610))
  })

  it('r8d2610Level / isR8D2610 一致', () => {
    for (const key of Object.keys(R8D2610)) expect(r8d2610Level(key)).toBe(r8d2610Of(key)!.level)
    const hit = Object.keys(R8D2610).find((k) => r8d2610Level(k) >= 5)!
    expect(isR8D2610(hit)).toBe(true)
    expect(isR8D2610('nope')).toBe(false)
  })

  it('r8d2610Line 含文字', () => {
    const key = Object.keys(R8D2610)[0]
    expect(r8d2610Line(key)).toContain(r8d2610Of(key)!.text)
  })
})
