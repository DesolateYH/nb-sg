import { describe, it, expect } from 'vitest'
import { R8D2420, r8d2420Of, r8d2420Line, r8d2420Level, isR8D2420, r8d2420Ids } from '../shared/social/npcR8d2420'

describe('NPC 刻苦魄', () => {
  it('每人都有刻苦魄记录', () => {
    for (const key of Object.keys(R8D2420)) {
      const v = r8d2420Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2420Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2420)[0]
    const v = r8d2420Of(key)!
    v.text = '污染'
    expect(r8d2420Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2420Of(bad)).toBeNull()
      expect(r8d2420Line(bad)).toBe('')
      expect(r8d2420Level(bad)).toBe(0)
      expect(isR8D2420(bad)).toBe(false)
    }
  })

  it('r8d2420Ids 与表键一致', () => {
    expect(r8d2420Ids()).toEqual(Object.keys(R8D2420))
  })

  it('r8d2420Level / isR8D2420 一致', () => {
    for (const key of Object.keys(R8D2420)) expect(r8d2420Level(key)).toBe(r8d2420Of(key)!.level)
    const hit = Object.keys(R8D2420).find((k) => r8d2420Level(k) >= 5)!
    expect(isR8D2420(hit)).toBe(true)
    expect(isR8D2420('nope')).toBe(false)
  })

  it('r8d2420Line 含文字', () => {
    const key = Object.keys(R8D2420)[0]
    expect(r8d2420Line(key)).toContain(r8d2420Of(key)!.text)
  })
})
