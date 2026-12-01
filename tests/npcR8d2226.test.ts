import { describe, it, expect } from 'vitest'
import { R8D2226, r8d2226Of, r8d2226Line, r8d2226Level, isR8D2226, r8d2226Ids } from '../shared/social/npcR8d2226'

describe('NPC 踏实态', () => {
  it('每人都有踏实态记录', () => {
    for (const key of Object.keys(R8D2226)) {
      const v = r8d2226Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2226Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2226)[0]
    const v = r8d2226Of(key)!
    v.text = '污染'
    expect(r8d2226Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2226Of(bad)).toBeNull()
      expect(r8d2226Line(bad)).toBe('')
      expect(r8d2226Level(bad)).toBe(0)
      expect(isR8D2226(bad)).toBe(false)
    }
  })

  it('r8d2226Ids 与表键一致', () => {
    expect(r8d2226Ids()).toEqual(Object.keys(R8D2226))
  })

  it('r8d2226Level / isR8D2226 一致', () => {
    for (const key of Object.keys(R8D2226)) expect(r8d2226Level(key)).toBe(r8d2226Of(key)!.level)
    const hit = Object.keys(R8D2226).find((k) => r8d2226Level(k) >= 1)!
    expect(isR8D2226(hit)).toBe(true)
    expect(isR8D2226('nope')).toBe(false)
  })

  it('r8d2226Line 含文字', () => {
    const key = Object.keys(R8D2226)[0]
    expect(r8d2226Line(key)).toContain(r8d2226Of(key)!.text)
  })
})
