import { describe, it, expect } from 'vitest'
import { R8D2204, r8d2204Of, r8d2204Line, r8d2204Level, isR8D2204, r8d2204Ids } from '../shared/social/npcR8d2204'

describe('NPC 伶俐态', () => {
  it('每人都有伶俐态记录', () => {
    for (const key of Object.keys(R8D2204)) {
      const v = r8d2204Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2204Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2204)[0]
    const v = r8d2204Of(key)!
    v.text = '污染'
    expect(r8d2204Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2204Of(bad)).toBeNull()
      expect(r8d2204Line(bad)).toBe('')
      expect(r8d2204Level(bad)).toBe(0)
      expect(isR8D2204(bad)).toBe(false)
    }
  })

  it('r8d2204Ids 与表键一致', () => {
    expect(r8d2204Ids()).toEqual(Object.keys(R8D2204))
  })

  it('r8d2204Level / isR8D2204 一致', () => {
    for (const key of Object.keys(R8D2204)) expect(r8d2204Level(key)).toBe(r8d2204Of(key)!.level)
    const hit = Object.keys(R8D2204).find((k) => r8d2204Level(k) >= 4)!
    expect(isR8D2204(hit)).toBe(true)
    expect(isR8D2204('nope')).toBe(false)
  })

  it('r8d2204Line 含文字', () => {
    const key = Object.keys(R8D2204)[0]
    expect(r8d2204Line(key)).toContain(r8d2204Of(key)!.text)
  })
})
