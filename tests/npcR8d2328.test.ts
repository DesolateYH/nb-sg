import { describe, it, expect } from 'vitest'
import { R8D2328, r8d2328Of, r8d2328Line, r8d2328Level, isR8D2328, r8d2328Ids } from '../shared/social/npcR8d2328'

describe('NPC 老实魂', () => {
  it('每人都有老实魂记录', () => {
    for (const key of Object.keys(R8D2328)) {
      const v = r8d2328Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2328Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2328)[0]
    const v = r8d2328Of(key)!
    v.text = '污染'
    expect(r8d2328Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2328Of(bad)).toBeNull()
      expect(r8d2328Line(bad)).toBe('')
      expect(r8d2328Level(bad)).toBe(0)
      expect(isR8D2328(bad)).toBe(false)
    }
  })

  it('r8d2328Ids 与表键一致', () => {
    expect(r8d2328Ids()).toEqual(Object.keys(R8D2328))
  })

  it('r8d2328Level / isR8D2328 一致', () => {
    for (const key of Object.keys(R8D2328)) expect(r8d2328Level(key)).toBe(r8d2328Of(key)!.level)
    const hit = Object.keys(R8D2328).find((k) => r8d2328Level(k) >= 3)!
    expect(isR8D2328(hit)).toBe(true)
    expect(isR8D2328('nope')).toBe(false)
  })

  it('r8d2328Line 含文字', () => {
    const key = Object.keys(R8D2328)[0]
    expect(r8d2328Line(key)).toContain(r8d2328Of(key)!.text)
  })
})
