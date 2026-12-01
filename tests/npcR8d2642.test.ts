import { describe, it, expect } from 'vitest'
import { R8D2642, r8d2642Of, r8d2642Line, r8d2642Level, isR8D2642, r8d2642Ids } from '../shared/social/npcR8d2642'

describe('NPC 虚心韧', () => {
  it('每人都有虚心韧记录', () => {
    for (const key of Object.keys(R8D2642)) {
      const v = r8d2642Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2642Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2642)[0]
    const v = r8d2642Of(key)!
    v.text = '污染'
    expect(r8d2642Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2642Of(bad)).toBeNull()
      expect(r8d2642Line(bad)).toBe('')
      expect(r8d2642Level(bad)).toBe(0)
      expect(isR8D2642(bad)).toBe(false)
    }
  })

  it('r8d2642Ids 与表键一致', () => {
    expect(r8d2642Ids()).toEqual(Object.keys(R8D2642))
  })

  it('r8d2642Level / isR8D2642 一致', () => {
    for (const key of Object.keys(R8D2642)) expect(r8d2642Level(key)).toBe(r8d2642Of(key)!.level)
    const hit = Object.keys(R8D2642).find((k) => r8d2642Level(k) >= 2)!
    expect(isR8D2642(hit)).toBe(true)
    expect(isR8D2642('nope')).toBe(false)
  })

  it('r8d2642Line 含文字', () => {
    const key = Object.keys(R8D2642)[0]
    expect(r8d2642Line(key)).toContain(r8d2642Of(key)!.text)
  })
})
