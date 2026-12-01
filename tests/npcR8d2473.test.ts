import { describe, it, expect } from 'vitest'
import { R8D2473, r8d2473Of, r8d2473Line, r8d2473Level, isR8D2473, r8d2473Ids } from '../shared/social/npcR8d2473'

describe('NPC 豪迈魄', () => {
  it('每人都有豪迈魄记录', () => {
    for (const key of Object.keys(R8D2473)) {
      const v = r8d2473Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2473Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2473)[0]
    const v = r8d2473Of(key)!
    v.text = '污染'
    expect(r8d2473Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2473Of(bad)).toBeNull()
      expect(r8d2473Line(bad)).toBe('')
      expect(r8d2473Level(bad)).toBe(0)
      expect(isR8D2473(bad)).toBe(false)
    }
  })

  it('r8d2473Ids 与表键一致', () => {
    expect(r8d2473Ids()).toEqual(Object.keys(R8D2473))
  })

  it('r8d2473Level / isR8D2473 一致', () => {
    for (const key of Object.keys(R8D2473)) expect(r8d2473Level(key)).toBe(r8d2473Of(key)!.level)
    const hit = Object.keys(R8D2473).find((k) => r8d2473Level(k) >= 3)!
    expect(isR8D2473(hit)).toBe(true)
    expect(isR8D2473('nope')).toBe(false)
  })

  it('r8d2473Line 含文字', () => {
    const key = Object.keys(R8D2473)[0]
    expect(r8d2473Line(key)).toContain(r8d2473Of(key)!.text)
  })
})
