import { describe, it, expect } from 'vitest'
import { R8D1226, r8d1226Of, r8d1226Line, r8d1226Level, isR8D1226, r8d1226Ids } from '../shared/social/npcR8d1226'

describe('NPC 踏实意', () => {
  it('每人都有踏实意记录', () => {
    for (const key of Object.keys(R8D1226)) {
      const v = r8d1226Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1226Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1226)[0]
    const v = r8d1226Of(key)!
    v.text = '污染'
    expect(r8d1226Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1226Of(bad)).toBeNull()
      expect(r8d1226Line(bad)).toBe('')
      expect(r8d1226Level(bad)).toBe(0)
      expect(isR8D1226(bad)).toBe(false)
    }
  })

  it('r8d1226Ids 与表键一致', () => {
    expect(r8d1226Ids()).toEqual(Object.keys(R8D1226))
  })

  it('r8d1226Level / isR8D1226 一致', () => {
    for (const key of Object.keys(R8D1226)) expect(r8d1226Level(key)).toBe(r8d1226Of(key)!.level)
    const hit = Object.keys(R8D1226).find((k) => r8d1226Level(k) >= 1)!
    expect(isR8D1226(hit)).toBe(true)
    expect(isR8D1226('nope')).toBe(false)
  })

  it('r8d1226Line 含文字', () => {
    const key = Object.keys(R8D1226)[0]
    expect(r8d1226Line(key)).toContain(r8d1226Of(key)!.text)
  })
})
