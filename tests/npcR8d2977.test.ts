import { describe, it, expect } from 'vitest'
import { R8D2977, r8d2977Of, r8d2977Line, r8d2977Level, isR8D2977, r8d2977Ids } from '../shared/social/npcR8d2977'

describe('NPC 坦率穆', () => {
  it('每人都有坦率穆记录', () => {
    for (const key of Object.keys(R8D2977)) {
      const v = r8d2977Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2977Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2977)[0]
    const v = r8d2977Of(key)!
    v.text = '污染'
    expect(r8d2977Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2977Of(bad)).toBeNull()
      expect(r8d2977Line(bad)).toBe('')
      expect(r8d2977Level(bad)).toBe(0)
      expect(isR8D2977(bad)).toBe(false)
    }
  })

  it('r8d2977Ids 与表键一致', () => {
    expect(r8d2977Ids()).toEqual(Object.keys(R8D2977))
  })

  it('r8d2977Level / isR8D2977 一致', () => {
    for (const key of Object.keys(R8D2977)) expect(r8d2977Level(key)).toBe(r8d2977Of(key)!.level)
    const hit = Object.keys(R8D2977).find((k) => r8d2977Level(k) >= 2)!
    expect(isR8D2977(hit)).toBe(true)
    expect(isR8D2977('nope')).toBe(false)
  })

  it('r8d2977Line 含文字', () => {
    const key = Object.keys(R8D2977)[0]
    expect(r8d2977Line(key)).toContain(r8d2977Of(key)!.text)
  })
})
