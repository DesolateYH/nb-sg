import { describe, it, expect } from 'vitest'
import { R8D1303, r8d1303Of, r8d1303Line, r8d1303Level, isR8D1303, r8d1303Ids } from '../shared/social/npcR8d1303'

describe('NPC 机敏念', () => {
  it('每人都有机敏念记录', () => {
    for (const key of Object.keys(R8D1303)) {
      const v = r8d1303Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1303Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1303)[0]
    const v = r8d1303Of(key)!
    v.text = '污染'
    expect(r8d1303Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1303Of(bad)).toBeNull()
      expect(r8d1303Line(bad)).toBe('')
      expect(r8d1303Level(bad)).toBe(0)
      expect(isR8D1303(bad)).toBe(false)
    }
  })

  it('r8d1303Ids 与表键一致', () => {
    expect(r8d1303Ids()).toEqual(Object.keys(R8D1303))
  })

  it('r8d1303Level / isR8D1303 一致', () => {
    for (const key of Object.keys(R8D1303)) expect(r8d1303Level(key)).toBe(r8d1303Of(key)!.level)
    const hit = Object.keys(R8D1303).find((k) => r8d1303Level(k) >= 3)!
    expect(isR8D1303(hit)).toBe(true)
    expect(isR8D1303('nope')).toBe(false)
  })

  it('r8d1303Line 含文字', () => {
    const key = Object.keys(R8D1303)[0]
    expect(r8d1303Line(key)).toContain(r8d1303Of(key)!.text)
  })
})
