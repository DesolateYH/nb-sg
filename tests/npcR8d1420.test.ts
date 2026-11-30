import { describe, it, expect } from 'vitest'
import { R8D1420, r8d1420Of, r8d1420Line, r8d1420Level, isR8D1420, r8d1420Ids } from '../shared/social/npcR8d1420'

describe('NPC 刻苦思', () => {
  it('每人都有刻苦思记录', () => {
    for (const key of Object.keys(R8D1420)) {
      const v = r8d1420Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1420Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1420)[0]
    const v = r8d1420Of(key)!
    v.text = '污染'
    expect(r8d1420Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1420Of(bad)).toBeNull()
      expect(r8d1420Line(bad)).toBe('')
      expect(r8d1420Level(bad)).toBe(0)
      expect(isR8D1420(bad)).toBe(false)
    }
  })

  it('r8d1420Ids 与表键一致', () => {
    expect(r8d1420Ids()).toEqual(Object.keys(R8D1420))
  })

  it('r8d1420Level / isR8D1420 一致', () => {
    for (const key of Object.keys(R8D1420)) expect(r8d1420Level(key)).toBe(r8d1420Of(key)!.level)
    const hit = Object.keys(R8D1420).find((k) => r8d1420Level(k) >= 5)!
    expect(isR8D1420(hit)).toBe(true)
    expect(isR8D1420('nope')).toBe(false)
  })

  it('r8d1420Line 含文字', () => {
    const key = Object.keys(R8D1420)[0]
    expect(r8d1420Line(key)).toContain(r8d1420Of(key)!.text)
  })
})
