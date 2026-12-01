import { describe, it, expect } from 'vitest'
import { R8D2499, r8d2499Of, r8d2499Line, r8d2499Level, isR8D2499, r8d2499Ids } from '../shared/social/npcR8d2499'

describe('NPC 机智魄', () => {
  it('每人都有机智魄记录', () => {
    for (const key of Object.keys(R8D2499)) {
      const v = r8d2499Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2499Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2499)[0]
    const v = r8d2499Of(key)!
    v.text = '污染'
    expect(r8d2499Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2499Of(bad)).toBeNull()
      expect(r8d2499Line(bad)).toBe('')
      expect(r8d2499Level(bad)).toBe(0)
      expect(isR8D2499(bad)).toBe(false)
    }
  })

  it('r8d2499Ids 与表键一致', () => {
    expect(r8d2499Ids()).toEqual(Object.keys(R8D2499))
  })

  it('r8d2499Level / isR8D2499 一致', () => {
    for (const key of Object.keys(R8D2499)) expect(r8d2499Level(key)).toBe(r8d2499Of(key)!.level)
    const hit = Object.keys(R8D2499).find((k) => r8d2499Level(k) >= 4)!
    expect(isR8D2499(hit)).toBe(true)
    expect(isR8D2499('nope')).toBe(false)
  })

  it('r8d2499Line 含文字', () => {
    const key = Object.keys(R8D2499)[0]
    expect(r8d2499Line(key)).toContain(r8d2499Of(key)!.text)
  })
})
