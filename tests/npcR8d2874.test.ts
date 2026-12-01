import { describe, it, expect } from 'vitest'
import { R8D2874, r8d2874Of, r8d2874Line, r8d2874Level, isR8D2874, r8d2874Ids } from '../shared/social/npcR8d2874'

describe('NPC 粗犷肃', () => {
  it('每人都有粗犷肃记录', () => {
    for (const key of Object.keys(R8D2874)) {
      const v = r8d2874Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2874Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2874)[0]
    const v = r8d2874Of(key)!
    v.text = '污染'
    expect(r8d2874Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2874Of(bad)).toBeNull()
      expect(r8d2874Line(bad)).toBe('')
      expect(r8d2874Level(bad)).toBe(0)
      expect(isR8D2874(bad)).toBe(false)
    }
  })

  it('r8d2874Ids 与表键一致', () => {
    expect(r8d2874Ids()).toEqual(Object.keys(R8D2874))
  })

  it('r8d2874Level / isR8D2874 一致', () => {
    for (const key of Object.keys(R8D2874)) expect(r8d2874Level(key)).toBe(r8d2874Of(key)!.level)
    const hit = Object.keys(R8D2874).find((k) => r8d2874Level(k) >= 4)!
    expect(isR8D2874(hit)).toBe(true)
    expect(isR8D2874('nope')).toBe(false)
  })

  it('r8d2874Line 含文字', () => {
    const key = Object.keys(R8D2874)[0]
    expect(r8d2874Line(key)).toContain(r8d2874Of(key)!.text)
  })
})
