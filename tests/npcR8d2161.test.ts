import { describe, it, expect } from 'vitest'
import { R8D2161, r8d2161Of, r8d2161Line, r8d2161Level, isR8D2161, r8d2161Ids } from '../shared/social/npcR8d2161'

describe('NPC 幽默姿', () => {
  it('每人都有幽默姿记录', () => {
    for (const key of Object.keys(R8D2161)) {
      const v = r8d2161Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2161Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2161)[0]
    const v = r8d2161Of(key)!
    v.text = '污染'
    expect(r8d2161Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2161Of(bad)).toBeNull()
      expect(r8d2161Line(bad)).toBe('')
      expect(r8d2161Level(bad)).toBe(0)
      expect(isR8D2161(bad)).toBe(false)
    }
  })

  it('r8d2161Ids 与表键一致', () => {
    expect(r8d2161Ids()).toEqual(Object.keys(R8D2161))
  })

  it('r8d2161Level / isR8D2161 一致', () => {
    for (const key of Object.keys(R8D2161)) expect(r8d2161Level(key)).toBe(r8d2161Of(key)!.level)
    const hit = Object.keys(R8D2161).find((k) => r8d2161Level(k) >= 1)!
    expect(isR8D2161(hit)).toBe(true)
    expect(isR8D2161('nope')).toBe(false)
  })

  it('r8d2161Line 含文字', () => {
    const key = Object.keys(R8D2161)[0]
    expect(r8d2161Line(key)).toContain(r8d2161Of(key)!.text)
  })
})
