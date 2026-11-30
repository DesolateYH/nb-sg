import { describe, it, expect } from 'vitest'
import { R8D1887, r8d1887Of, r8d1887Line, r8d1887Level, isR8D1887, r8d1887Ids } from '../shared/social/npcR8d1887'

describe('NPC 廉洁格', () => {
  it('每人都有廉洁格记录', () => {
    for (const key of Object.keys(R8D1887)) {
      const v = r8d1887Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1887Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1887)[0]
    const v = r8d1887Of(key)!
    v.text = '污染'
    expect(r8d1887Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1887Of(bad)).toBeNull()
      expect(r8d1887Line(bad)).toBe('')
      expect(r8d1887Level(bad)).toBe(0)
      expect(isR8D1887(bad)).toBe(false)
    }
  })

  it('r8d1887Ids 与表键一致', () => {
    expect(r8d1887Ids()).toEqual(Object.keys(R8D1887))
  })

  it('r8d1887Level / isR8D1887 一致', () => {
    for (const key of Object.keys(R8D1887)) expect(r8d1887Level(key)).toBe(r8d1887Of(key)!.level)
    const hit = Object.keys(R8D1887).find((k) => r8d1887Level(k) >= 2)!
    expect(isR8D1887(hit)).toBe(true)
    expect(isR8D1887('nope')).toBe(false)
  })

  it('r8d1887Line 含文字', () => {
    const key = Object.keys(R8D1887)[0]
    expect(r8d1887Line(key)).toContain(r8d1887Of(key)!.text)
  })
})
