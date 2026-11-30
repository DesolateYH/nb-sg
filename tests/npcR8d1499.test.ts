import { describe, it, expect } from 'vitest'
import { R8D1499, r8d1499Of, r8d1499Line, r8d1499Level, isR8D1499, r8d1499Ids } from '../shared/social/npcR8d1499'

describe('NPC 机智思', () => {
  it('每人都有机智思记录', () => {
    for (const key of Object.keys(R8D1499)) {
      const v = r8d1499Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1499Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1499)[0]
    const v = r8d1499Of(key)!
    v.text = '污染'
    expect(r8d1499Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1499Of(bad)).toBeNull()
      expect(r8d1499Line(bad)).toBe('')
      expect(r8d1499Level(bad)).toBe(0)
      expect(isR8D1499(bad)).toBe(false)
    }
  })

  it('r8d1499Ids 与表键一致', () => {
    expect(r8d1499Ids()).toEqual(Object.keys(R8D1499))
  })

  it('r8d1499Level / isR8D1499 一致', () => {
    for (const key of Object.keys(R8D1499)) expect(r8d1499Level(key)).toBe(r8d1499Of(key)!.level)
    const hit = Object.keys(R8D1499).find((k) => r8d1499Level(k) >= 4)!
    expect(isR8D1499(hit)).toBe(true)
    expect(isR8D1499('nope')).toBe(false)
  })

  it('r8d1499Line 含文字', () => {
    const key = Object.keys(R8D1499)[0]
    expect(r8d1499Line(key)).toContain(r8d1499Of(key)!.text)
  })
})
