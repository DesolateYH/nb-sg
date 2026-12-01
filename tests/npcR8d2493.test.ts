import { describe, it, expect } from 'vitest'
import { R8D2493, r8d2493Of, r8d2493Line, r8d2493Level, isR8D2493, r8d2493Ids } from '../shared/social/npcR8d2493'

describe('NPC 无私魄', () => {
  it('每人都有无私魄记录', () => {
    for (const key of Object.keys(R8D2493)) {
      const v = r8d2493Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2493Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2493)[0]
    const v = r8d2493Of(key)!
    v.text = '污染'
    expect(r8d2493Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2493Of(bad)).toBeNull()
      expect(r8d2493Line(bad)).toBe('')
      expect(r8d2493Level(bad)).toBe(0)
      expect(isR8D2493(bad)).toBe(false)
    }
  })

  it('r8d2493Ids 与表键一致', () => {
    expect(r8d2493Ids()).toEqual(Object.keys(R8D2493))
  })

  it('r8d2493Level / isR8D2493 一致', () => {
    for (const key of Object.keys(R8D2493)) expect(r8d2493Level(key)).toBe(r8d2493Of(key)!.level)
    const hit = Object.keys(R8D2493).find((k) => r8d2493Level(k) >= 3)!
    expect(isR8D2493(hit)).toBe(true)
    expect(isR8D2493('nope')).toBe(false)
  })

  it('r8d2493Line 含文字', () => {
    const key = Object.keys(R8D2493)[0]
    expect(r8d2493Line(key)).toContain(r8d2493Of(key)!.text)
  })
})
