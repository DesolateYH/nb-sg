import { describe, it, expect } from 'vitest'
import { R8D2288, r8d2288Of, r8d2288Line, r8d2288Level, isR8D2288, r8d2288Ids } from '../shared/social/npcR8d2288'

describe('NPC 清白态', () => {
  it('每人都有清白态记录', () => {
    for (const key of Object.keys(R8D2288)) {
      const v = r8d2288Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2288Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2288)[0]
    const v = r8d2288Of(key)!
    v.text = '污染'
    expect(r8d2288Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2288Of(bad)).toBeNull()
      expect(r8d2288Line(bad)).toBe('')
      expect(r8d2288Level(bad)).toBe(0)
      expect(isR8D2288(bad)).toBe(false)
    }
  })

  it('r8d2288Ids 与表键一致', () => {
    expect(r8d2288Ids()).toEqual(Object.keys(R8D2288))
  })

  it('r8d2288Level / isR8D2288 一致', () => {
    for (const key of Object.keys(R8D2288)) expect(r8d2288Level(key)).toBe(r8d2288Of(key)!.level)
    const hit = Object.keys(R8D2288).find((k) => r8d2288Level(k) >= 3)!
    expect(isR8D2288(hit)).toBe(true)
    expect(isR8D2288('nope')).toBe(false)
  })

  it('r8d2288Line 含文字', () => {
    const key = Object.keys(R8D2288)[0]
    expect(r8d2288Line(key)).toContain(r8d2288Of(key)!.text)
  })
})
