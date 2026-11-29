import { describe, it, expect } from 'vitest'
import { R8D0780, r8d0780Of, r8d0780Line, r8d0780Level, isR8D0780, r8d0780Ids } from '../shared/social/npcR8d0780'

describe('NPC 温柔骨', () => {
  it('每人都有温柔骨记录', () => {
    for (const key of Object.keys(R8D0780)) {
      const v = r8d0780Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0780Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0780)[0]
    const v = r8d0780Of(key)!
    v.text = '污染'
    expect(r8d0780Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0780Of(bad)).toBeNull()
      expect(r8d0780Line(bad)).toBe('')
      expect(r8d0780Level(bad)).toBe(0)
      expect(isR8D0780(bad)).toBe(false)
    }
  })

  it('r8d0780Ids 与表键一致', () => {
    expect(r8d0780Ids()).toEqual(Object.keys(R8D0780))
  })

  it('r8d0780Level / isR8D0780 一致', () => {
    for (const key of Object.keys(R8D0780)) expect(r8d0780Level(key)).toBe(r8d0780Of(key)!.level)
    const hit = Object.keys(R8D0780).find((k) => r8d0780Level(k) >= 5)!
    expect(isR8D0780(hit)).toBe(true)
    expect(isR8D0780('nope')).toBe(false)
  })

  it('r8d0780Line 含文字', () => {
    const key = Object.keys(R8D0780)[0]
    expect(r8d0780Line(key)).toContain(r8d0780Of(key)!.text)
  })
})
