import { describe, it, expect } from 'vitest'
import { R8D1705, r8d1705Of, r8d1705Line, r8d1705Level, isR8D1705, r8d1705Ids } from '../shared/social/npcR8d1705'

describe('NPC 敏锐品', () => {
  it('每人都有敏锐品记录', () => {
    for (const key of Object.keys(R8D1705)) {
      const v = r8d1705Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1705Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1705)[0]
    const v = r8d1705Of(key)!
    v.text = '污染'
    expect(r8d1705Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1705Of(bad)).toBeNull()
      expect(r8d1705Line(bad)).toBe('')
      expect(r8d1705Level(bad)).toBe(0)
      expect(isR8D1705(bad)).toBe(false)
    }
  })

  it('r8d1705Ids 与表键一致', () => {
    expect(r8d1705Ids()).toEqual(Object.keys(R8D1705))
  })

  it('r8d1705Level / isR8D1705 一致', () => {
    for (const key of Object.keys(R8D1705)) expect(r8d1705Level(key)).toBe(r8d1705Of(key)!.level)
    const hit = Object.keys(R8D1705).find((k) => r8d1705Level(k) >= 5)!
    expect(isR8D1705(hit)).toBe(true)
    expect(isR8D1705('nope')).toBe(false)
  })

  it('r8d1705Line 含文字', () => {
    const key = Object.keys(R8D1705)[0]
    expect(r8d1705Line(key)).toContain(r8d1705Of(key)!.text)
  })
})
