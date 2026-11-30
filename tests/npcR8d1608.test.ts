import { describe, it, expect } from 'vitest'
import { R8D1608, r8d1608Of, r8d1608Line, r8d1608Level, isR8D1608, r8d1608Ids } from '../shared/social/npcR8d1608'

describe('NPC 沉稳识', () => {
  it('每人都有沉稳识记录', () => {
    for (const key of Object.keys(R8D1608)) {
      const v = r8d1608Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1608Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1608)[0]
    const v = r8d1608Of(key)!
    v.text = '污染'
    expect(r8d1608Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1608Of(bad)).toBeNull()
      expect(r8d1608Line(bad)).toBe('')
      expect(r8d1608Level(bad)).toBe(0)
      expect(isR8D1608(bad)).toBe(false)
    }
  })

  it('r8d1608Ids 与表键一致', () => {
    expect(r8d1608Ids()).toEqual(Object.keys(R8D1608))
  })

  it('r8d1608Level / isR8D1608 一致', () => {
    for (const key of Object.keys(R8D1608)) expect(r8d1608Level(key)).toBe(r8d1608Of(key)!.level)
    const hit = Object.keys(R8D1608).find((k) => r8d1608Level(k) >= 3)!
    expect(isR8D1608(hit)).toBe(true)
    expect(isR8D1608('nope')).toBe(false)
  })

  it('r8d1608Line 含文字', () => {
    const key = Object.keys(R8D1608)[0]
    expect(r8d1608Line(key)).toContain(r8d1608Of(key)!.text)
  })
})
