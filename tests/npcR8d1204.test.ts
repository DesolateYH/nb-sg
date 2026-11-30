import { describe, it, expect } from 'vitest'
import { R8D1204, r8d1204Of, r8d1204Line, r8d1204Level, isR8D1204, r8d1204Ids } from '../shared/social/npcR8d1204'

describe('NPC 伶俐意', () => {
  it('每人都有伶俐意记录', () => {
    for (const key of Object.keys(R8D1204)) {
      const v = r8d1204Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1204Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1204)[0]
    const v = r8d1204Of(key)!
    v.text = '污染'
    expect(r8d1204Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1204Of(bad)).toBeNull()
      expect(r8d1204Line(bad)).toBe('')
      expect(r8d1204Level(bad)).toBe(0)
      expect(isR8D1204(bad)).toBe(false)
    }
  })

  it('r8d1204Ids 与表键一致', () => {
    expect(r8d1204Ids()).toEqual(Object.keys(R8D1204))
  })

  it('r8d1204Level / isR8D1204 一致', () => {
    for (const key of Object.keys(R8D1204)) expect(r8d1204Level(key)).toBe(r8d1204Of(key)!.level)
    const hit = Object.keys(R8D1204).find((k) => r8d1204Level(k) >= 4)!
    expect(isR8D1204(hit)).toBe(true)
    expect(isR8D1204('nope')).toBe(false)
  })

  it('r8d1204Line 含文字', () => {
    const key = Object.keys(R8D1204)[0]
    expect(r8d1204Line(key)).toContain(r8d1204Of(key)!.text)
  })
})
