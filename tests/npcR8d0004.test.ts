import { describe, it, expect } from 'vitest'
import { R8D0004, r8d0004Of, r8d0004Line, r8d0004Level, isR8D0004, r8d0004Ids } from '../shared/social/npcR8d0004'

describe('NPC 伶俐度', () => {
  it('每人都有伶俐度记录', () => {
    for (const key of Object.keys(R8D0004)) {
      const v = r8d0004Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0004Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0004)[0]
    const v = r8d0004Of(key)!
    v.text = '污染'
    expect(r8d0004Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0004Of(bad)).toBeNull()
      expect(r8d0004Line(bad)).toBe('')
      expect(r8d0004Level(bad)).toBe(0)
      expect(isR8D0004(bad)).toBe(false)
    }
  })

  it('r8d0004Ids 与表键一致', () => {
    expect(r8d0004Ids()).toEqual(Object.keys(R8D0004))
  })

  it('r8d0004Level / isR8D0004 一致', () => {
    for (const key of Object.keys(R8D0004)) expect(r8d0004Level(key)).toBe(r8d0004Of(key)!.level)
    const hit = Object.keys(R8D0004).find((k) => r8d0004Level(k) >= 4)!
    expect(isR8D0004(hit)).toBe(true)
    expect(isR8D0004('nope')).toBe(false)
  })

  it('r8d0004Line 含文字', () => {
    const key = Object.keys(R8D0004)[0]
    expect(r8d0004Line(key)).toContain(r8d0004Of(key)!.text)
  })
})
