import { describe, it, expect } from 'vitest'
import { R8D1005, r8d1005Of, r8d1005Line, r8d1005Level, isR8D1005, r8d1005Ids } from '../shared/social/npcR8d1005'

describe('NPC 敏锐志', () => {
  it('每人都有敏锐志记录', () => {
    for (const key of Object.keys(R8D1005)) {
      const v = r8d1005Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1005Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1005)[0]
    const v = r8d1005Of(key)!
    v.text = '污染'
    expect(r8d1005Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1005Of(bad)).toBeNull()
      expect(r8d1005Line(bad)).toBe('')
      expect(r8d1005Level(bad)).toBe(0)
      expect(isR8D1005(bad)).toBe(false)
    }
  })

  it('r8d1005Ids 与表键一致', () => {
    expect(r8d1005Ids()).toEqual(Object.keys(R8D1005))
  })

  it('r8d1005Level / isR8D1005 一致', () => {
    for (const key of Object.keys(R8D1005)) expect(r8d1005Level(key)).toBe(r8d1005Of(key)!.level)
    const hit = Object.keys(R8D1005).find((k) => r8d1005Level(k) >= 5)!
    expect(isR8D1005(hit)).toBe(true)
    expect(isR8D1005('nope')).toBe(false)
  })

  it('r8d1005Line 含文字', () => {
    const key = Object.keys(R8D1005)[0]
    expect(r8d1005Line(key)).toContain(r8d1005Of(key)!.text)
  })
})
