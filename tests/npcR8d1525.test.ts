import { describe, it, expect } from 'vitest'
import { R8D1525, r8d1525Of, r8d1525Line, r8d1525Level, isR8D1525, r8d1525Ids } from '../shared/social/npcR8d1525'

describe('NPC 耐心见', () => {
  it('每人都有耐心见记录', () => {
    for (const key of Object.keys(R8D1525)) {
      const v = r8d1525Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1525Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1525)[0]
    const v = r8d1525Of(key)!
    v.text = '污染'
    expect(r8d1525Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1525Of(bad)).toBeNull()
      expect(r8d1525Line(bad)).toBe('')
      expect(r8d1525Level(bad)).toBe(0)
      expect(isR8D1525(bad)).toBe(false)
    }
  })

  it('r8d1525Ids 与表键一致', () => {
    expect(r8d1525Ids()).toEqual(Object.keys(R8D1525))
  })

  it('r8d1525Level / isR8D1525 一致', () => {
    for (const key of Object.keys(R8D1525)) expect(r8d1525Level(key)).toBe(r8d1525Of(key)!.level)
    const hit = Object.keys(R8D1525).find((k) => r8d1525Level(k) >= 5)!
    expect(isR8D1525(hit)).toBe(true)
    expect(isR8D1525('nope')).toBe(false)
  })

  it('r8d1525Line 含文字', () => {
    const key = Object.keys(R8D1525)[0]
    expect(r8d1525Line(key)).toContain(r8d1525Of(key)!.text)
  })
})
