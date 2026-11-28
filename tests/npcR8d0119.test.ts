import { describe, it, expect } from 'vitest'
import { R8D0119, r8d0119Of, r8d0119Line, r8d0119Level, isR8D0119, r8d0119Ids } from '../shared/social/npcR8d0119'

describe('NPC 勤快感', () => {
  it('每人都有勤快感记录', () => {
    for (const key of Object.keys(R8D0119)) {
      const v = r8d0119Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0119Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0119)[0]
    const v = r8d0119Of(key)!
    v.text = '污染'
    expect(r8d0119Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0119Of(bad)).toBeNull()
      expect(r8d0119Line(bad)).toBe('')
      expect(r8d0119Level(bad)).toBe(0)
      expect(isR8D0119(bad)).toBe(false)
    }
  })

  it('r8d0119Ids 与表键一致', () => {
    expect(r8d0119Ids()).toEqual(Object.keys(R8D0119))
  })

  it('r8d0119Level / isR8D0119 一致', () => {
    for (const key of Object.keys(R8D0119)) expect(r8d0119Level(key)).toBe(r8d0119Of(key)!.level)
    const hit = Object.keys(R8D0119).find((k) => r8d0119Level(k) >= 4)!
    expect(isR8D0119(hit)).toBe(true)
    expect(isR8D0119('nope')).toBe(false)
  })

  it('r8d0119Line 含文字', () => {
    const key = Object.keys(R8D0119)[0]
    expect(r8d0119Line(key)).toContain(r8d0119Of(key)!.text)
  })
})
