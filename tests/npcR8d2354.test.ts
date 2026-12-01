import { describe, it, expect } from 'vitest'
import { R8D2354, r8d2354Of, r8d2354Line, r8d2354Level, isR8D2354, r8d2354Ids } from '../shared/social/npcR8d2354'

describe('NPC 仗义魂', () => {
  it('每人都有仗义魂记录', () => {
    for (const key of Object.keys(R8D2354)) {
      const v = r8d2354Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2354Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2354)[0]
    const v = r8d2354Of(key)!
    v.text = '污染'
    expect(r8d2354Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2354Of(bad)).toBeNull()
      expect(r8d2354Line(bad)).toBe('')
      expect(r8d2354Level(bad)).toBe(0)
      expect(isR8D2354(bad)).toBe(false)
    }
  })

  it('r8d2354Ids 与表键一致', () => {
    expect(r8d2354Ids()).toEqual(Object.keys(R8D2354))
  })

  it('r8d2354Level / isR8D2354 一致', () => {
    for (const key of Object.keys(R8D2354)) expect(r8d2354Level(key)).toBe(r8d2354Of(key)!.level)
    const hit = Object.keys(R8D2354).find((k) => r8d2354Level(k) >= 4)!
    expect(isR8D2354(hit)).toBe(true)
    expect(isR8D2354('nope')).toBe(false)
  })

  it('r8d2354Line 含文字', () => {
    const key = Object.keys(R8D2354)[0]
    expect(r8d2354Line(key)).toContain(r8d2354Of(key)!.text)
  })
})
