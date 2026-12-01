import { describe, it, expect } from 'vitest'
import { R8D2314, r8d2314Of, r8d2314Line, r8d2314Level, isR8D2314, r8d2314Ids } from '../shared/social/npcR8d2314'

describe('NPC 决绝魂', () => {
  it('每人都有决绝魂记录', () => {
    for (const key of Object.keys(R8D2314)) {
      const v = r8d2314Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2314Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2314)[0]
    const v = r8d2314Of(key)!
    v.text = '污染'
    expect(r8d2314Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2314Of(bad)).toBeNull()
      expect(r8d2314Line(bad)).toBe('')
      expect(r8d2314Level(bad)).toBe(0)
      expect(isR8D2314(bad)).toBe(false)
    }
  })

  it('r8d2314Ids 与表键一致', () => {
    expect(r8d2314Ids()).toEqual(Object.keys(R8D2314))
  })

  it('r8d2314Level / isR8D2314 一致', () => {
    for (const key of Object.keys(R8D2314)) expect(r8d2314Level(key)).toBe(r8d2314Of(key)!.level)
    const hit = Object.keys(R8D2314).find((k) => r8d2314Level(k) >= 4)!
    expect(isR8D2314(hit)).toBe(true)
    expect(isR8D2314('nope')).toBe(false)
  })

  it('r8d2314Line 含文字', () => {
    const key = Object.keys(R8D2314)[0]
    expect(r8d2314Line(key)).toContain(r8d2314Of(key)!.text)
  })
})
