import { describe, it, expect } from 'vitest'
import { R8D0161, r8d0161Of, r8d0161Line, r8d0161Level, isR8D0161, r8d0161Ids } from '../shared/social/npcR8d0161'

describe('NPC 幽默感', () => {
  it('每人都有幽默感记录', () => {
    for (const key of Object.keys(R8D0161)) {
      const v = r8d0161Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0161Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0161)[0]
    const v = r8d0161Of(key)!
    v.text = '污染'
    expect(r8d0161Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0161Of(bad)).toBeNull()
      expect(r8d0161Line(bad)).toBe('')
      expect(r8d0161Level(bad)).toBe(0)
      expect(isR8D0161(bad)).toBe(false)
    }
  })

  it('r8d0161Ids 与表键一致', () => {
    expect(r8d0161Ids()).toEqual(Object.keys(R8D0161))
  })

  it('r8d0161Level / isR8D0161 一致', () => {
    for (const key of Object.keys(R8D0161)) expect(r8d0161Level(key)).toBe(r8d0161Of(key)!.level)
    const hit = Object.keys(R8D0161).find((k) => r8d0161Level(k) >= 1)!
    expect(isR8D0161(hit)).toBe(true)
    expect(isR8D0161('nope')).toBe(false)
  })

  it('r8d0161Line 含文字', () => {
    const key = Object.keys(R8D0161)[0]
    expect(r8d0161Line(key)).toContain(r8d0161Of(key)!.text)
  })
})
