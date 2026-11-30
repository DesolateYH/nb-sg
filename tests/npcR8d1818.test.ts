import { describe, it, expect } from 'vitest'
import { R8D1818, r8d1818Of, r8d1818Line, r8d1818Level, isR8D1818, r8d1818Ids } from '../shared/social/npcR8d1818'

describe('NPC 勤勉格', () => {
  it('每人都有勤勉格记录', () => {
    for (const key of Object.keys(R8D1818)) {
      const v = r8d1818Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1818Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1818)[0]
    const v = r8d1818Of(key)!
    v.text = '污染'
    expect(r8d1818Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1818Of(bad)).toBeNull()
      expect(r8d1818Line(bad)).toBe('')
      expect(r8d1818Level(bad)).toBe(0)
      expect(isR8D1818(bad)).toBe(false)
    }
  })

  it('r8d1818Ids 与表键一致', () => {
    expect(r8d1818Ids()).toEqual(Object.keys(R8D1818))
  })

  it('r8d1818Level / isR8D1818 一致', () => {
    for (const key of Object.keys(R8D1818)) expect(r8d1818Level(key)).toBe(r8d1818Of(key)!.level)
    const hit = Object.keys(R8D1818).find((k) => r8d1818Level(k) >= 3)!
    expect(isR8D1818(hit)).toBe(true)
    expect(isR8D1818('nope')).toBe(false)
  })

  it('r8d1818Line 含文字', () => {
    const key = Object.keys(R8D1818)[0]
    expect(r8d1818Line(key)).toContain(r8d1818Of(key)!.text)
  })
})
