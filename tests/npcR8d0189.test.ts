import { describe, it, expect } from 'vitest'
import { R8D0189, r8d0189Of, r8d0189Line, r8d0189Level, isR8D0189, r8d0189Ids } from '../shared/social/npcR8d0189'

describe('NPC 守信感', () => {
  it('每人都有守信感记录', () => {
    for (const key of Object.keys(R8D0189)) {
      const v = r8d0189Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0189Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0189)[0]
    const v = r8d0189Of(key)!
    v.text = '污染'
    expect(r8d0189Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0189Of(bad)).toBeNull()
      expect(r8d0189Line(bad)).toBe('')
      expect(r8d0189Level(bad)).toBe(0)
      expect(isR8D0189(bad)).toBe(false)
    }
  })

  it('r8d0189Ids 与表键一致', () => {
    expect(r8d0189Ids()).toEqual(Object.keys(R8D0189))
  })

  it('r8d0189Level / isR8D0189 一致', () => {
    for (const key of Object.keys(R8D0189)) expect(r8d0189Level(key)).toBe(r8d0189Of(key)!.level)
    const hit = Object.keys(R8D0189).find((k) => r8d0189Level(k) >= 4)!
    expect(isR8D0189(hit)).toBe(true)
    expect(isR8D0189('nope')).toBe(false)
  })

  it('r8d0189Line 含文字', () => {
    const key = Object.keys(R8D0189)[0]
    expect(r8d0189Line(key)).toContain(r8d0189Of(key)!.text)
  })
})
