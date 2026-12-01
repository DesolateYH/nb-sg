import { describe, it, expect } from 'vitest'
import { R8D2806, r8d2806Of, r8d2806Line, r8d2806Level, isR8D2806, r8d2806Ids } from '../shared/social/npcR8d2806'

describe('NPC 果敢肃', () => {
  it('每人都有果敢肃记录', () => {
    for (const key of Object.keys(R8D2806)) {
      const v = r8d2806Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2806Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2806)[0]
    const v = r8d2806Of(key)!
    v.text = '污染'
    expect(r8d2806Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2806Of(bad)).toBeNull()
      expect(r8d2806Line(bad)).toBe('')
      expect(r8d2806Level(bad)).toBe(0)
      expect(isR8D2806(bad)).toBe(false)
    }
  })

  it('r8d2806Ids 与表键一致', () => {
    expect(r8d2806Ids()).toEqual(Object.keys(R8D2806))
  })

  it('r8d2806Level / isR8D2806 一致', () => {
    for (const key of Object.keys(R8D2806)) expect(r8d2806Level(key)).toBe(r8d2806Of(key)!.level)
    const hit = Object.keys(R8D2806).find((k) => r8d2806Level(k) >= 1)!
    expect(isR8D2806(hit)).toBe(true)
    expect(isR8D2806('nope')).toBe(false)
  })

  it('r8d2806Line 含文字', () => {
    const key = Object.keys(R8D2806)[0]
    expect(r8d2806Line(key)).toContain(r8d2806Of(key)!.text)
  })
})
