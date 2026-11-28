import { describe, it, expect } from 'vitest'
import { R8D0303, r8d0303Of, r8d0303Line, r8d0303Level, isR8D0303, r8d0303Ids } from '../shared/social/npcR8d0303'

describe('NPC 机敏心', () => {
  it('每人都有机敏心记录', () => {
    for (const key of Object.keys(R8D0303)) {
      const v = r8d0303Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0303Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0303)[0]
    const v = r8d0303Of(key)!
    v.text = '污染'
    expect(r8d0303Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0303Of(bad)).toBeNull()
      expect(r8d0303Line(bad)).toBe('')
      expect(r8d0303Level(bad)).toBe(0)
      expect(isR8D0303(bad)).toBe(false)
    }
  })

  it('r8d0303Ids 与表键一致', () => {
    expect(r8d0303Ids()).toEqual(Object.keys(R8D0303))
  })

  it('r8d0303Level / isR8D0303 一致', () => {
    for (const key of Object.keys(R8D0303)) expect(r8d0303Level(key)).toBe(r8d0303Of(key)!.level)
    const hit = Object.keys(R8D0303).find((k) => r8d0303Level(k) >= 3)!
    expect(isR8D0303(hit)).toBe(true)
    expect(isR8D0303('nope')).toBe(false)
  })

  it('r8d0303Line 含文字', () => {
    const key = Object.keys(R8D0303)[0]
    expect(r8d0303Line(key)).toContain(r8d0303Of(key)!.text)
  })
})
