import { describe, it, expect } from 'vitest'
import { R8D1689, r8d1689Of, r8d1689Line, r8d1689Level, isR8D1689, r8d1689Ids } from '../shared/social/npcR8d1689'

describe('NPC 守信识', () => {
  it('每人都有守信识记录', () => {
    for (const key of Object.keys(R8D1689)) {
      const v = r8d1689Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1689Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1689)[0]
    const v = r8d1689Of(key)!
    v.text = '污染'
    expect(r8d1689Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1689Of(bad)).toBeNull()
      expect(r8d1689Line(bad)).toBe('')
      expect(r8d1689Level(bad)).toBe(0)
      expect(isR8D1689(bad)).toBe(false)
    }
  })

  it('r8d1689Ids 与表键一致', () => {
    expect(r8d1689Ids()).toEqual(Object.keys(R8D1689))
  })

  it('r8d1689Level / isR8D1689 一致', () => {
    for (const key of Object.keys(R8D1689)) expect(r8d1689Level(key)).toBe(r8d1689Of(key)!.level)
    const hit = Object.keys(R8D1689).find((k) => r8d1689Level(k) >= 4)!
    expect(isR8D1689(hit)).toBe(true)
    expect(isR8D1689('nope')).toBe(false)
  })

  it('r8d1689Line 含文字', () => {
    const key = Object.keys(R8D1689)[0]
    expect(r8d1689Line(key)).toContain(r8d1689Of(key)!.text)
  })
})
