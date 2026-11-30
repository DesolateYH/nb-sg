import { describe, it, expect } from 'vitest'
import { R8D1542, r8d1542Of, r8d1542Line, r8d1542Level, isR8D1542, r8d1542Ids } from '../shared/social/npcR8d1542'

describe('NPC 虚心见', () => {
  it('每人都有虚心见记录', () => {
    for (const key of Object.keys(R8D1542)) {
      const v = r8d1542Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1542Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1542)[0]
    const v = r8d1542Of(key)!
    v.text = '污染'
    expect(r8d1542Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1542Of(bad)).toBeNull()
      expect(r8d1542Line(bad)).toBe('')
      expect(r8d1542Level(bad)).toBe(0)
      expect(isR8D1542(bad)).toBe(false)
    }
  })

  it('r8d1542Ids 与表键一致', () => {
    expect(r8d1542Ids()).toEqual(Object.keys(R8D1542))
  })

  it('r8d1542Level / isR8D1542 一致', () => {
    for (const key of Object.keys(R8D1542)) expect(r8d1542Level(key)).toBe(r8d1542Of(key)!.level)
    const hit = Object.keys(R8D1542).find((k) => r8d1542Level(k) >= 2)!
    expect(isR8D1542(hit)).toBe(true)
    expect(isR8D1542('nope')).toBe(false)
  })

  it('r8d1542Line 含文字', () => {
    const key = Object.keys(R8D1542)[0]
    expect(r8d1542Line(key)).toContain(r8d1542Of(key)!.text)
  })
})
