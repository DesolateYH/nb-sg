import { describe, it, expect } from 'vitest'
import { R8D2303, r8d2303Of, r8d2303Line, r8d2303Level, isR8D2303, r8d2303Ids } from '../shared/social/npcR8d2303'

describe('NPC 机敏魂', () => {
  it('每人都有机敏魂记录', () => {
    for (const key of Object.keys(R8D2303)) {
      const v = r8d2303Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2303Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2303)[0]
    const v = r8d2303Of(key)!
    v.text = '污染'
    expect(r8d2303Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2303Of(bad)).toBeNull()
      expect(r8d2303Line(bad)).toBe('')
      expect(r8d2303Level(bad)).toBe(0)
      expect(isR8D2303(bad)).toBe(false)
    }
  })

  it('r8d2303Ids 与表键一致', () => {
    expect(r8d2303Ids()).toEqual(Object.keys(R8D2303))
  })

  it('r8d2303Level / isR8D2303 一致', () => {
    for (const key of Object.keys(R8D2303)) expect(r8d2303Level(key)).toBe(r8d2303Of(key)!.level)
    const hit = Object.keys(R8D2303).find((k) => r8d2303Level(k) >= 3)!
    expect(isR8D2303(hit)).toBe(true)
    expect(isR8D2303('nope')).toBe(false)
  })

  it('r8d2303Line 含文字', () => {
    const key = Object.keys(R8D2303)[0]
    expect(r8d2303Line(key)).toContain(r8d2303Of(key)!.text)
  })
})
