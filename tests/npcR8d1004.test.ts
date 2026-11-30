import { describe, it, expect } from 'vitest'
import { R8D1004, r8d1004Of, r8d1004Line, r8d1004Level, isR8D1004, r8d1004Ids } from '../shared/social/npcR8d1004'

describe('NPC 伶俐志', () => {
  it('每人都有伶俐志记录', () => {
    for (const key of Object.keys(R8D1004)) {
      const v = r8d1004Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1004Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1004)[0]
    const v = r8d1004Of(key)!
    v.text = '污染'
    expect(r8d1004Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1004Of(bad)).toBeNull()
      expect(r8d1004Line(bad)).toBe('')
      expect(r8d1004Level(bad)).toBe(0)
      expect(isR8D1004(bad)).toBe(false)
    }
  })

  it('r8d1004Ids 与表键一致', () => {
    expect(r8d1004Ids()).toEqual(Object.keys(R8D1004))
  })

  it('r8d1004Level / isR8D1004 一致', () => {
    for (const key of Object.keys(R8D1004)) expect(r8d1004Level(key)).toBe(r8d1004Of(key)!.level)
    const hit = Object.keys(R8D1004).find((k) => r8d1004Level(k) >= 4)!
    expect(isR8D1004(hit)).toBe(true)
    expect(isR8D1004('nope')).toBe(false)
  })

  it('r8d1004Line 含文字', () => {
    const key = Object.keys(R8D1004)[0]
    expect(r8d1004Line(key)).toContain(r8d1004Of(key)!.text)
  })
})
