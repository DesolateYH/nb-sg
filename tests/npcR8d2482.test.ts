import { describe, it, expect } from 'vitest'
import { R8D2482, r8d2482Of, r8d2482Line, r8d2482Level, isR8D2482, r8d2482Ids } from '../shared/social/npcR8d2482'

describe('NPC 周到魄', () => {
  it('每人都有周到魄记录', () => {
    for (const key of Object.keys(R8D2482)) {
      const v = r8d2482Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2482Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2482)[0]
    const v = r8d2482Of(key)!
    v.text = '污染'
    expect(r8d2482Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2482Of(bad)).toBeNull()
      expect(r8d2482Line(bad)).toBe('')
      expect(r8d2482Level(bad)).toBe(0)
      expect(isR8D2482(bad)).toBe(false)
    }
  })

  it('r8d2482Ids 与表键一致', () => {
    expect(r8d2482Ids()).toEqual(Object.keys(R8D2482))
  })

  it('r8d2482Level / isR8D2482 一致', () => {
    for (const key of Object.keys(R8D2482)) expect(r8d2482Level(key)).toBe(r8d2482Of(key)!.level)
    const hit = Object.keys(R8D2482).find((k) => r8d2482Level(k) >= 2)!
    expect(isR8D2482(hit)).toBe(true)
    expect(isR8D2482('nope')).toBe(false)
  })

  it('r8d2482Line 含文字', () => {
    const key = Object.keys(R8D2482)[0]
    expect(r8d2482Line(key)).toContain(r8d2482Of(key)!.text)
  })
})
