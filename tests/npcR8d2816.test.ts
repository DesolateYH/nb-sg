import { describe, it, expect } from 'vitest'
import { R8D2816, r8d2816Of, r8d2816Line, r8d2816Level, isR8D2816, r8d2816Ids } from '../shared/social/npcR8d2816'

describe('NPC 倔强肃', () => {
  it('每人都有倔强肃记录', () => {
    for (const key of Object.keys(R8D2816)) {
      const v = r8d2816Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2816Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2816)[0]
    const v = r8d2816Of(key)!
    v.text = '污染'
    expect(r8d2816Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2816Of(bad)).toBeNull()
      expect(r8d2816Line(bad)).toBe('')
      expect(r8d2816Level(bad)).toBe(0)
      expect(isR8D2816(bad)).toBe(false)
    }
  })

  it('r8d2816Ids 与表键一致', () => {
    expect(r8d2816Ids()).toEqual(Object.keys(R8D2816))
  })

  it('r8d2816Level / isR8D2816 一致', () => {
    for (const key of Object.keys(R8D2816)) expect(r8d2816Level(key)).toBe(r8d2816Of(key)!.level)
    const hit = Object.keys(R8D2816).find((k) => r8d2816Level(k) >= 1)!
    expect(isR8D2816(hit)).toBe(true)
    expect(isR8D2816('nope')).toBe(false)
  })

  it('r8d2816Line 含文字', () => {
    const key = Object.keys(R8D2816)[0]
    expect(r8d2816Line(key)).toContain(r8d2816Of(key)!.text)
  })
})
