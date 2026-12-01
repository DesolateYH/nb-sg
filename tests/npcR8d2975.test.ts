import { describe, it, expect } from 'vitest'
import { R8D2975, r8d2975Of, r8d2975Line, r8d2975Level, isR8D2975, r8d2975Ids } from '../shared/social/npcR8d2975'

describe('NPC 豪放穆', () => {
  it('每人都有豪放穆记录', () => {
    for (const key of Object.keys(R8D2975)) {
      const v = r8d2975Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2975Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2975)[0]
    const v = r8d2975Of(key)!
    v.text = '污染'
    expect(r8d2975Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2975Of(bad)).toBeNull()
      expect(r8d2975Line(bad)).toBe('')
      expect(r8d2975Level(bad)).toBe(0)
      expect(isR8D2975(bad)).toBe(false)
    }
  })

  it('r8d2975Ids 与表键一致', () => {
    expect(r8d2975Ids()).toEqual(Object.keys(R8D2975))
  })

  it('r8d2975Level / isR8D2975 一致', () => {
    for (const key of Object.keys(R8D2975)) expect(r8d2975Level(key)).toBe(r8d2975Of(key)!.level)
    const hit = Object.keys(R8D2975).find((k) => r8d2975Level(k) >= 5)!
    expect(isR8D2975(hit)).toBe(true)
    expect(isR8D2975('nope')).toBe(false)
  })

  it('r8d2975Line 含文字', () => {
    const key = Object.keys(R8D2975)[0]
    expect(r8d2975Line(key)).toContain(r8d2975Of(key)!.text)
  })
})
