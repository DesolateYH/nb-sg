import { describe, it, expect } from 'vitest'
import { R8D0975, r8d0975Of, r8d0975Line, r8d0975Level, isR8D0975, r8d0975Ids } from '../shared/social/npcR8d0975'

describe('NPC 豪放锋', () => {
  it('每人都有豪放锋记录', () => {
    for (const key of Object.keys(R8D0975)) {
      const v = r8d0975Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0975Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0975)[0]
    const v = r8d0975Of(key)!
    v.text = '污染'
    expect(r8d0975Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0975Of(bad)).toBeNull()
      expect(r8d0975Line(bad)).toBe('')
      expect(r8d0975Level(bad)).toBe(0)
      expect(isR8D0975(bad)).toBe(false)
    }
  })

  it('r8d0975Ids 与表键一致', () => {
    expect(r8d0975Ids()).toEqual(Object.keys(R8D0975))
  })

  it('r8d0975Level / isR8D0975 一致', () => {
    for (const key of Object.keys(R8D0975)) expect(r8d0975Level(key)).toBe(r8d0975Of(key)!.level)
    const hit = Object.keys(R8D0975).find((k) => r8d0975Level(k) >= 5)!
    expect(isR8D0975(hit)).toBe(true)
    expect(isR8D0975('nope')).toBe(false)
  })

  it('r8d0975Line 含文字', () => {
    const key = Object.keys(R8D0975)[0]
    expect(r8d0975Line(key)).toContain(r8d0975Of(key)!.text)
  })
})
