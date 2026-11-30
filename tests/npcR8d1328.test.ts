import { describe, it, expect } from 'vitest'
import { R8D1328, r8d1328Of, r8d1328Line, r8d1328Level, isR8D1328, r8d1328Ids } from '../shared/social/npcR8d1328'

describe('NPC 老实念', () => {
  it('每人都有老实念记录', () => {
    for (const key of Object.keys(R8D1328)) {
      const v = r8d1328Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1328Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1328)[0]
    const v = r8d1328Of(key)!
    v.text = '污染'
    expect(r8d1328Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1328Of(bad)).toBeNull()
      expect(r8d1328Line(bad)).toBe('')
      expect(r8d1328Level(bad)).toBe(0)
      expect(isR8D1328(bad)).toBe(false)
    }
  })

  it('r8d1328Ids 与表键一致', () => {
    expect(r8d1328Ids()).toEqual(Object.keys(R8D1328))
  })

  it('r8d1328Level / isR8D1328 一致', () => {
    for (const key of Object.keys(R8D1328)) expect(r8d1328Level(key)).toBe(r8d1328Of(key)!.level)
    const hit = Object.keys(R8D1328).find((k) => r8d1328Level(k) >= 3)!
    expect(isR8D1328(hit)).toBe(true)
    expect(isR8D1328('nope')).toBe(false)
  })

  it('r8d1328Line 含文字', () => {
    const key = Object.keys(R8D1328)[0]
    expect(r8d1328Line(key)).toContain(r8d1328Of(key)!.text)
  })
})
