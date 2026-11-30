import { describe, it, expect } from 'vitest'
import { R8D1119, r8d1119Of, r8d1119Line, r8d1119Level, isR8D1119, r8d1119Ids } from '../shared/social/npcR8d1119'

describe('NPC 勤快情', () => {
  it('每人都有勤快情记录', () => {
    for (const key of Object.keys(R8D1119)) {
      const v = r8d1119Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1119Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1119)[0]
    const v = r8d1119Of(key)!
    v.text = '污染'
    expect(r8d1119Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1119Of(bad)).toBeNull()
      expect(r8d1119Line(bad)).toBe('')
      expect(r8d1119Level(bad)).toBe(0)
      expect(isR8D1119(bad)).toBe(false)
    }
  })

  it('r8d1119Ids 与表键一致', () => {
    expect(r8d1119Ids()).toEqual(Object.keys(R8D1119))
  })

  it('r8d1119Level / isR8D1119 一致', () => {
    for (const key of Object.keys(R8D1119)) expect(r8d1119Level(key)).toBe(r8d1119Of(key)!.level)
    const hit = Object.keys(R8D1119).find((k) => r8d1119Level(k) >= 4)!
    expect(isR8D1119(hit)).toBe(true)
    expect(isR8D1119('nope')).toBe(false)
  })

  it('r8d1119Line 含文字', () => {
    const key = Object.keys(R8D1119)[0]
    expect(r8d1119Line(key)).toContain(r8d1119Of(key)!.text)
  })
})
