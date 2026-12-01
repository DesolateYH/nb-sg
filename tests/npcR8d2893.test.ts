import { describe, it, expect } from 'vitest'
import { R8D2893, r8d2893Of, r8d2893Line, r8d2893Level, isR8D2893, r8d2893Ids } from '../shared/social/npcR8d2893'

describe('NPC 无私肃', () => {
  it('每人都有无私肃记录', () => {
    for (const key of Object.keys(R8D2893)) {
      const v = r8d2893Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2893Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2893)[0]
    const v = r8d2893Of(key)!
    v.text = '污染'
    expect(r8d2893Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2893Of(bad)).toBeNull()
      expect(r8d2893Line(bad)).toBe('')
      expect(r8d2893Level(bad)).toBe(0)
      expect(isR8D2893(bad)).toBe(false)
    }
  })

  it('r8d2893Ids 与表键一致', () => {
    expect(r8d2893Ids()).toEqual(Object.keys(R8D2893))
  })

  it('r8d2893Level / isR8D2893 一致', () => {
    for (const key of Object.keys(R8D2893)) expect(r8d2893Level(key)).toBe(r8d2893Of(key)!.level)
    const hit = Object.keys(R8D2893).find((k) => r8d2893Level(k) >= 3)!
    expect(isR8D2893(hit)).toBe(true)
    expect(isR8D2893('nope')).toBe(false)
  })

  it('r8d2893Line 含文字', () => {
    const key = Object.keys(R8D2893)[0]
    expect(r8d2893Line(key)).toContain(r8d2893Of(key)!.text)
  })
})
