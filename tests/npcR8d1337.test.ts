import { describe, it, expect } from 'vitest'
import { R8D1337, r8d1337Of, r8d1337Line, r8d1337Level, isR8D1337, r8d1337Ids } from '../shared/social/npcR8d1337'

describe('NPC 宽容念', () => {
  it('每人都有宽容念记录', () => {
    for (const key of Object.keys(R8D1337)) {
      const v = r8d1337Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1337Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1337)[0]
    const v = r8d1337Of(key)!
    v.text = '污染'
    expect(r8d1337Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1337Of(bad)).toBeNull()
      expect(r8d1337Line(bad)).toBe('')
      expect(r8d1337Level(bad)).toBe(0)
      expect(isR8D1337(bad)).toBe(false)
    }
  })

  it('r8d1337Ids 与表键一致', () => {
    expect(r8d1337Ids()).toEqual(Object.keys(R8D1337))
  })

  it('r8d1337Level / isR8D1337 一致', () => {
    for (const key of Object.keys(R8D1337)) expect(r8d1337Level(key)).toBe(r8d1337Of(key)!.level)
    const hit = Object.keys(R8D1337).find((k) => r8d1337Level(k) >= 2)!
    expect(isR8D1337(hit)).toBe(true)
    expect(isR8D1337('nope')).toBe(false)
  })

  it('r8d1337Line 含文字', () => {
    const key = Object.keys(R8D1337)[0]
    expect(r8d1337Line(key)).toContain(r8d1337Of(key)!.text)
  })
})
