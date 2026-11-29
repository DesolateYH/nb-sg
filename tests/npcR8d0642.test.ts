import { describe, it, expect } from 'vitest'
import { R8D0642, r8d0642Of, r8d0642Line, r8d0642Level, isR8D0642, r8d0642Ids } from '../shared/social/npcR8d0642'

describe('NPC 虚心韵', () => {
  it('每人都有虚心韵记录', () => {
    for (const key of Object.keys(R8D0642)) {
      const v = r8d0642Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0642Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0642)[0]
    const v = r8d0642Of(key)!
    v.text = '污染'
    expect(r8d0642Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0642Of(bad)).toBeNull()
      expect(r8d0642Line(bad)).toBe('')
      expect(r8d0642Level(bad)).toBe(0)
      expect(isR8D0642(bad)).toBe(false)
    }
  })

  it('r8d0642Ids 与表键一致', () => {
    expect(r8d0642Ids()).toEqual(Object.keys(R8D0642))
  })

  it('r8d0642Level / isR8D0642 一致', () => {
    for (const key of Object.keys(R8D0642)) expect(r8d0642Level(key)).toBe(r8d0642Of(key)!.level)
    const hit = Object.keys(R8D0642).find((k) => r8d0642Level(k) >= 2)!
    expect(isR8D0642(hit)).toBe(true)
    expect(isR8D0642('nope')).toBe(false)
  })

  it('r8d0642Line 含文字', () => {
    const key = Object.keys(R8D0642)[0]
    expect(r8d0642Line(key)).toContain(r8d0642Of(key)!.text)
  })
})
