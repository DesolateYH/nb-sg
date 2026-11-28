import { describe, it, expect } from 'vitest'
import { R8D0168, r8d0168Of, r8d0168Line, r8d0168Level, isR8D0168, r8d0168Ids } from '../shared/social/npcR8d0168'

describe('NPC 勇猛感', () => {
  it('每人都有勇猛感记录', () => {
    for (const key of Object.keys(R8D0168)) {
      const v = r8d0168Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0168Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0168)[0]
    const v = r8d0168Of(key)!
    v.text = '污染'
    expect(r8d0168Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0168Of(bad)).toBeNull()
      expect(r8d0168Line(bad)).toBe('')
      expect(r8d0168Level(bad)).toBe(0)
      expect(isR8D0168(bad)).toBe(false)
    }
  })

  it('r8d0168Ids 与表键一致', () => {
    expect(r8d0168Ids()).toEqual(Object.keys(R8D0168))
  })

  it('r8d0168Level / isR8D0168 一致', () => {
    for (const key of Object.keys(R8D0168)) expect(r8d0168Level(key)).toBe(r8d0168Of(key)!.level)
    const hit = Object.keys(R8D0168).find((k) => r8d0168Level(k) >= 3)!
    expect(isR8D0168(hit)).toBe(true)
    expect(isR8D0168('nope')).toBe(false)
  })

  it('r8d0168Line 含文字', () => {
    const key = Object.keys(R8D0168)[0]
    expect(r8d0168Line(key)).toContain(r8d0168Of(key)!.text)
  })
})
