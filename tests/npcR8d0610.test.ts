import { describe, it, expect } from 'vitest'
import { R8D0610, r8d0610Of, r8d0610Line, r8d0610Level, isR8D0610, r8d0610Ids } from '../shared/social/npcR8d0610'

describe('NPC 冷静韵', () => {
  it('每人都有冷静韵记录', () => {
    for (const key of Object.keys(R8D0610)) {
      const v = r8d0610Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0610Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0610)[0]
    const v = r8d0610Of(key)!
    v.text = '污染'
    expect(r8d0610Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0610Of(bad)).toBeNull()
      expect(r8d0610Line(bad)).toBe('')
      expect(r8d0610Level(bad)).toBe(0)
      expect(isR8D0610(bad)).toBe(false)
    }
  })

  it('r8d0610Ids 与表键一致', () => {
    expect(r8d0610Ids()).toEqual(Object.keys(R8D0610))
  })

  it('r8d0610Level / isR8D0610 一致', () => {
    for (const key of Object.keys(R8D0610)) expect(r8d0610Level(key)).toBe(r8d0610Of(key)!.level)
    const hit = Object.keys(R8D0610).find((k) => r8d0610Level(k) >= 5)!
    expect(isR8D0610(hit)).toBe(true)
    expect(isR8D0610('nope')).toBe(false)
  })

  it('r8d0610Line 含文字', () => {
    const key = Object.keys(R8D0610)[0]
    expect(r8d0610Line(key)).toContain(r8d0610Of(key)!.text)
  })
})
