import { describe, it, expect } from 'vitest'
import { R8D0328, r8d0328Of, r8d0328Line, r8d0328Level, isR8D0328, r8d0328Ids } from '../shared/social/npcR8d0328'

describe('NPC 老实心', () => {
  it('每人都有老实心记录', () => {
    for (const key of Object.keys(R8D0328)) {
      const v = r8d0328Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0328Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0328)[0]
    const v = r8d0328Of(key)!
    v.text = '污染'
    expect(r8d0328Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0328Of(bad)).toBeNull()
      expect(r8d0328Line(bad)).toBe('')
      expect(r8d0328Level(bad)).toBe(0)
      expect(isR8D0328(bad)).toBe(false)
    }
  })

  it('r8d0328Ids 与表键一致', () => {
    expect(r8d0328Ids()).toEqual(Object.keys(R8D0328))
  })

  it('r8d0328Level / isR8D0328 一致', () => {
    for (const key of Object.keys(R8D0328)) expect(r8d0328Level(key)).toBe(r8d0328Of(key)!.level)
    const hit = Object.keys(R8D0328).find((k) => r8d0328Level(k) >= 3)!
    expect(isR8D0328(hit)).toBe(true)
    expect(isR8D0328('nope')).toBe(false)
  })

  it('r8d0328Line 含文字', () => {
    const key = Object.keys(R8D0328)[0]
    expect(r8d0328Line(key)).toContain(r8d0328Of(key)!.text)
  })
})
