import { describe, it, expect } from 'vitest'
import { R8D0608, r8d0608Of, r8d0608Line, r8d0608Level, isR8D0608, r8d0608Ids } from '../shared/social/npcR8d0608'

describe('NPC 沉稳韵', () => {
  it('每人都有沉稳韵记录', () => {
    for (const key of Object.keys(R8D0608)) {
      const v = r8d0608Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0608Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0608)[0]
    const v = r8d0608Of(key)!
    v.text = '污染'
    expect(r8d0608Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0608Of(bad)).toBeNull()
      expect(r8d0608Line(bad)).toBe('')
      expect(r8d0608Level(bad)).toBe(0)
      expect(isR8D0608(bad)).toBe(false)
    }
  })

  it('r8d0608Ids 与表键一致', () => {
    expect(r8d0608Ids()).toEqual(Object.keys(R8D0608))
  })

  it('r8d0608Level / isR8D0608 一致', () => {
    for (const key of Object.keys(R8D0608)) expect(r8d0608Level(key)).toBe(r8d0608Of(key)!.level)
    const hit = Object.keys(R8D0608).find((k) => r8d0608Level(k) >= 3)!
    expect(isR8D0608(hit)).toBe(true)
    expect(isR8D0608('nope')).toBe(false)
  })

  it('r8d0608Line 含文字', () => {
    const key = Object.keys(R8D0608)[0]
    expect(r8d0608Line(key)).toContain(r8d0608Of(key)!.text)
  })
})
