import { describe, it, expect } from 'vitest'
import { R8D2189, r8d2189Of, r8d2189Line, r8d2189Level, isR8D2189, r8d2189Ids } from '../shared/social/npcR8d2189'

describe('NPC 守信姿', () => {
  it('每人都有守信姿记录', () => {
    for (const key of Object.keys(R8D2189)) {
      const v = r8d2189Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2189Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2189)[0]
    const v = r8d2189Of(key)!
    v.text = '污染'
    expect(r8d2189Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2189Of(bad)).toBeNull()
      expect(r8d2189Line(bad)).toBe('')
      expect(r8d2189Level(bad)).toBe(0)
      expect(isR8D2189(bad)).toBe(false)
    }
  })

  it('r8d2189Ids 与表键一致', () => {
    expect(r8d2189Ids()).toEqual(Object.keys(R8D2189))
  })

  it('r8d2189Level / isR8D2189 一致', () => {
    for (const key of Object.keys(R8D2189)) expect(r8d2189Level(key)).toBe(r8d2189Of(key)!.level)
    const hit = Object.keys(R8D2189).find((k) => r8d2189Level(k) >= 4)!
    expect(isR8D2189(hit)).toBe(true)
    expect(isR8D2189('nope')).toBe(false)
  })

  it('r8d2189Line 含文字', () => {
    const key = Object.keys(R8D2189)[0]
    expect(r8d2189Line(key)).toContain(r8d2189Of(key)!.text)
  })
})
