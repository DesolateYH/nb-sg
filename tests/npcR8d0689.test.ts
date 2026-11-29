import { describe, it, expect } from 'vitest'
import { R8D0689, r8d0689Of, r8d0689Line, r8d0689Level, isR8D0689, r8d0689Ids } from '../shared/social/npcR8d0689'

describe('NPC 守信韵', () => {
  it('每人都有守信韵记录', () => {
    for (const key of Object.keys(R8D0689)) {
      const v = r8d0689Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0689Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0689)[0]
    const v = r8d0689Of(key)!
    v.text = '污染'
    expect(r8d0689Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0689Of(bad)).toBeNull()
      expect(r8d0689Line(bad)).toBe('')
      expect(r8d0689Level(bad)).toBe(0)
      expect(isR8D0689(bad)).toBe(false)
    }
  })

  it('r8d0689Ids 与表键一致', () => {
    expect(r8d0689Ids()).toEqual(Object.keys(R8D0689))
  })

  it('r8d0689Level / isR8D0689 一致', () => {
    for (const key of Object.keys(R8D0689)) expect(r8d0689Level(key)).toBe(r8d0689Of(key)!.level)
    const hit = Object.keys(R8D0689).find((k) => r8d0689Level(k) >= 4)!
    expect(isR8D0689(hit)).toBe(true)
    expect(isR8D0689('nope')).toBe(false)
  })

  it('r8d0689Line 含文字', () => {
    const key = Object.keys(R8D0689)[0]
    expect(r8d0689Line(key)).toContain(r8d0689Of(key)!.text)
  })
})
