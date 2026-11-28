import { describe, it, expect } from 'vitest'
import { R8D0226, r8d0226Of, r8d0226Line, r8d0226Level, isR8D0226, r8d0226Ids } from '../shared/social/npcR8d0226'

describe('NPC 踏实性', () => {
  it('每人都有踏实性记录', () => {
    for (const key of Object.keys(R8D0226)) {
      const v = r8d0226Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0226Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0226)[0]
    const v = r8d0226Of(key)!
    v.text = '污染'
    expect(r8d0226Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0226Of(bad)).toBeNull()
      expect(r8d0226Line(bad)).toBe('')
      expect(r8d0226Level(bad)).toBe(0)
      expect(isR8D0226(bad)).toBe(false)
    }
  })

  it('r8d0226Ids 与表键一致', () => {
    expect(r8d0226Ids()).toEqual(Object.keys(R8D0226))
  })

  it('r8d0226Level / isR8D0226 一致', () => {
    for (const key of Object.keys(R8D0226)) expect(r8d0226Level(key)).toBe(r8d0226Of(key)!.level)
    const hit = Object.keys(R8D0226).find((k) => r8d0226Level(k) >= 1)!
    expect(isR8D0226(hit)).toBe(true)
    expect(isR8D0226('nope')).toBe(false)
  })

  it('r8d0226Line 含文字', () => {
    const key = Object.keys(R8D0226)[0]
    expect(r8d0226Line(key)).toContain(r8d0226Of(key)!.text)
  })
})
