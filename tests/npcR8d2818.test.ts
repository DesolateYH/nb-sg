import { describe, it, expect } from 'vitest'
import { R8D2818, r8d2818Of, r8d2818Line, r8d2818Level, isR8D2818, r8d2818Ids } from '../shared/social/npcR8d2818'

describe('NPC 勤勉肃', () => {
  it('每人都有勤勉肃记录', () => {
    for (const key of Object.keys(R8D2818)) {
      const v = r8d2818Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2818Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2818)[0]
    const v = r8d2818Of(key)!
    v.text = '污染'
    expect(r8d2818Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2818Of(bad)).toBeNull()
      expect(r8d2818Line(bad)).toBe('')
      expect(r8d2818Level(bad)).toBe(0)
      expect(isR8D2818(bad)).toBe(false)
    }
  })

  it('r8d2818Ids 与表键一致', () => {
    expect(r8d2818Ids()).toEqual(Object.keys(R8D2818))
  })

  it('r8d2818Level / isR8D2818 一致', () => {
    for (const key of Object.keys(R8D2818)) expect(r8d2818Level(key)).toBe(r8d2818Of(key)!.level)
    const hit = Object.keys(R8D2818).find((k) => r8d2818Level(k) >= 3)!
    expect(isR8D2818(hit)).toBe(true)
    expect(isR8D2818('nope')).toBe(false)
  })

  it('r8d2818Line 含文字', () => {
    const key = Object.keys(R8D2818)[0]
    expect(r8d2818Line(key)).toContain(r8d2818Of(key)!.text)
  })
})
