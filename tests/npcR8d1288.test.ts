import { describe, it, expect } from 'vitest'
import { R8D1288, r8d1288Of, r8d1288Line, r8d1288Level, isR8D1288, r8d1288Ids } from '../shared/social/npcR8d1288'

describe('NPC 清白意', () => {
  it('每人都有清白意记录', () => {
    for (const key of Object.keys(R8D1288)) {
      const v = r8d1288Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1288Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1288)[0]
    const v = r8d1288Of(key)!
    v.text = '污染'
    expect(r8d1288Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1288Of(bad)).toBeNull()
      expect(r8d1288Line(bad)).toBe('')
      expect(r8d1288Level(bad)).toBe(0)
      expect(isR8D1288(bad)).toBe(false)
    }
  })

  it('r8d1288Ids 与表键一致', () => {
    expect(r8d1288Ids()).toEqual(Object.keys(R8D1288))
  })

  it('r8d1288Level / isR8D1288 一致', () => {
    for (const key of Object.keys(R8D1288)) expect(r8d1288Level(key)).toBe(r8d1288Of(key)!.level)
    const hit = Object.keys(R8D1288).find((k) => r8d1288Level(k) >= 3)!
    expect(isR8D1288(hit)).toBe(true)
    expect(isR8D1288('nope')).toBe(false)
  })

  it('r8d1288Line 含文字', () => {
    const key = Object.keys(R8D1288)[0]
    expect(r8d1288Line(key)).toContain(r8d1288Of(key)!.text)
  })
})
