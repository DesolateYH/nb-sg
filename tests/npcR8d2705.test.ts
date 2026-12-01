import { describe, it, expect } from 'vitest'
import { R8D2705, r8d2705Of, r8d2705Line, r8d2705Level, isR8D2705, r8d2705Ids } from '../shared/social/npcR8d2705'

describe('NPC 敏锐朗', () => {
  it('每人都有敏锐朗记录', () => {
    for (const key of Object.keys(R8D2705)) {
      const v = r8d2705Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2705Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2705)[0]
    const v = r8d2705Of(key)!
    v.text = '污染'
    expect(r8d2705Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2705Of(bad)).toBeNull()
      expect(r8d2705Line(bad)).toBe('')
      expect(r8d2705Level(bad)).toBe(0)
      expect(isR8D2705(bad)).toBe(false)
    }
  })

  it('r8d2705Ids 与表键一致', () => {
    expect(r8d2705Ids()).toEqual(Object.keys(R8D2705))
  })

  it('r8d2705Level / isR8D2705 一致', () => {
    for (const key of Object.keys(R8D2705)) expect(r8d2705Level(key)).toBe(r8d2705Of(key)!.level)
    const hit = Object.keys(R8D2705).find((k) => r8d2705Level(k) >= 5)!
    expect(isR8D2705(hit)).toBe(true)
    expect(isR8D2705('nope')).toBe(false)
  })

  it('r8d2705Line 含文字', () => {
    const key = Object.keys(R8D2705)[0]
    expect(r8d2705Line(key)).toContain(r8d2705Of(key)!.text)
  })
})
