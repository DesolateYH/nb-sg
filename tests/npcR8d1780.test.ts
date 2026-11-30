import { describe, it, expect } from 'vitest'
import { R8D1780, r8d1780Of, r8d1780Line, r8d1780Level, isR8D1780, r8d1780Ids } from '../shared/social/npcR8d1780'

describe('NPC 温柔品', () => {
  it('每人都有温柔品记录', () => {
    for (const key of Object.keys(R8D1780)) {
      const v = r8d1780Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1780Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1780)[0]
    const v = r8d1780Of(key)!
    v.text = '污染'
    expect(r8d1780Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1780Of(bad)).toBeNull()
      expect(r8d1780Line(bad)).toBe('')
      expect(r8d1780Level(bad)).toBe(0)
      expect(isR8D1780(bad)).toBe(false)
    }
  })

  it('r8d1780Ids 与表键一致', () => {
    expect(r8d1780Ids()).toEqual(Object.keys(R8D1780))
  })

  it('r8d1780Level / isR8D1780 一致', () => {
    for (const key of Object.keys(R8D1780)) expect(r8d1780Level(key)).toBe(r8d1780Of(key)!.level)
    const hit = Object.keys(R8D1780).find((k) => r8d1780Level(k) >= 5)!
    expect(isR8D1780(hit)).toBe(true)
    expect(isR8D1780('nope')).toBe(false)
  })

  it('r8d1780Line 含文字', () => {
    const key = Object.keys(R8D1780)[0]
    expect(r8d1780Line(key)).toContain(r8d1780Of(key)!.text)
  })
})
