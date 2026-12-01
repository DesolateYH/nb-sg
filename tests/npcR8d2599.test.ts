import { describe, it, expect } from 'vitest'
import { R8D2599, r8d2599Of, r8d2599Line, r8d2599Level, isR8D2599, r8d2599Ids } from '../shared/social/npcR8d2599'

describe('NPC 机智锐', () => {
  it('每人都有机智锐记录', () => {
    for (const key of Object.keys(R8D2599)) {
      const v = r8d2599Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2599Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2599)[0]
    const v = r8d2599Of(key)!
    v.text = '污染'
    expect(r8d2599Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2599Of(bad)).toBeNull()
      expect(r8d2599Line(bad)).toBe('')
      expect(r8d2599Level(bad)).toBe(0)
      expect(isR8D2599(bad)).toBe(false)
    }
  })

  it('r8d2599Ids 与表键一致', () => {
    expect(r8d2599Ids()).toEqual(Object.keys(R8D2599))
  })

  it('r8d2599Level / isR8D2599 一致', () => {
    for (const key of Object.keys(R8D2599)) expect(r8d2599Level(key)).toBe(r8d2599Of(key)!.level)
    const hit = Object.keys(R8D2599).find((k) => r8d2599Level(k) >= 4)!
    expect(isR8D2599(hit)).toBe(true)
    expect(isR8D2599('nope')).toBe(false)
  })

  it('r8d2599Line 含文字', () => {
    const key = Object.keys(R8D2599)[0]
    expect(r8d2599Line(key)).toContain(r8d2599Of(key)!.text)
  })
})
