import { describe, it, expect } from 'vitest'
import { R8D2119, r8d2119Of, r8d2119Line, r8d2119Level, isR8D2119, r8d2119Ids } from '../shared/social/npcR8d2119'

describe('NPC 勤快姿', () => {
  it('每人都有勤快姿记录', () => {
    for (const key of Object.keys(R8D2119)) {
      const v = r8d2119Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2119Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2119)[0]
    const v = r8d2119Of(key)!
    v.text = '污染'
    expect(r8d2119Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2119Of(bad)).toBeNull()
      expect(r8d2119Line(bad)).toBe('')
      expect(r8d2119Level(bad)).toBe(0)
      expect(isR8D2119(bad)).toBe(false)
    }
  })

  it('r8d2119Ids 与表键一致', () => {
    expect(r8d2119Ids()).toEqual(Object.keys(R8D2119))
  })

  it('r8d2119Level / isR8D2119 一致', () => {
    for (const key of Object.keys(R8D2119)) expect(r8d2119Level(key)).toBe(r8d2119Of(key)!.level)
    const hit = Object.keys(R8D2119).find((k) => r8d2119Level(k) >= 4)!
    expect(isR8D2119(hit)).toBe(true)
    expect(isR8D2119('nope')).toBe(false)
  })

  it('r8d2119Line 含文字', () => {
    const key = Object.keys(R8D2119)[0]
    expect(r8d2119Line(key)).toContain(r8d2119Of(key)!.text)
  })
})
