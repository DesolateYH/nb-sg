import { describe, it, expect } from 'vitest'
import { R8D2689, r8d2689Of, r8d2689Line, r8d2689Level, isR8D2689, r8d2689Ids } from '../shared/social/npcR8d2689'

describe('NPC 守信韧', () => {
  it('每人都有守信韧记录', () => {
    for (const key of Object.keys(R8D2689)) {
      const v = r8d2689Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2689Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2689)[0]
    const v = r8d2689Of(key)!
    v.text = '污染'
    expect(r8d2689Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2689Of(bad)).toBeNull()
      expect(r8d2689Line(bad)).toBe('')
      expect(r8d2689Level(bad)).toBe(0)
      expect(isR8D2689(bad)).toBe(false)
    }
  })

  it('r8d2689Ids 与表键一致', () => {
    expect(r8d2689Ids()).toEqual(Object.keys(R8D2689))
  })

  it('r8d2689Level / isR8D2689 一致', () => {
    for (const key of Object.keys(R8D2689)) expect(r8d2689Level(key)).toBe(r8d2689Of(key)!.level)
    const hit = Object.keys(R8D2689).find((k) => r8d2689Level(k) >= 4)!
    expect(isR8D2689(hit)).toBe(true)
    expect(isR8D2689('nope')).toBe(false)
  })

  it('r8d2689Line 含文字', () => {
    const key = Object.keys(R8D2689)[0]
    expect(r8d2689Line(key)).toContain(r8d2689Of(key)!.text)
  })
})
