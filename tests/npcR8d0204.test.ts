import { describe, it, expect } from 'vitest'
import { R8D0204, r8d0204Of, r8d0204Line, r8d0204Level, isR8D0204, r8d0204Ids } from '../shared/social/npcR8d0204'

describe('NPC 伶俐性', () => {
  it('每人都有伶俐性记录', () => {
    for (const key of Object.keys(R8D0204)) {
      const v = r8d0204Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0204Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0204)[0]
    const v = r8d0204Of(key)!
    v.text = '污染'
    expect(r8d0204Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0204Of(bad)).toBeNull()
      expect(r8d0204Line(bad)).toBe('')
      expect(r8d0204Level(bad)).toBe(0)
      expect(isR8D0204(bad)).toBe(false)
    }
  })

  it('r8d0204Ids 与表键一致', () => {
    expect(r8d0204Ids()).toEqual(Object.keys(R8D0204))
  })

  it('r8d0204Level / isR8D0204 一致', () => {
    for (const key of Object.keys(R8D0204)) expect(r8d0204Level(key)).toBe(r8d0204Of(key)!.level)
    const hit = Object.keys(R8D0204).find((k) => r8d0204Level(k) >= 4)!
    expect(isR8D0204(hit)).toBe(true)
    expect(isR8D0204('nope')).toBe(false)
  })

  it('r8d0204Line 含文字', () => {
    const key = Object.keys(R8D0204)[0]
    expect(r8d0204Line(key)).toContain(r8d0204Of(key)!.text)
  })
})
