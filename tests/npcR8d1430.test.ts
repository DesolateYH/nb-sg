import { describe, it, expect } from 'vitest'
import { R8D1430, r8d1430Of, r8d1430Line, r8d1430Level, isR8D1430, r8d1430Ids } from '../shared/social/npcR8d1430'

describe('NPC 诚恳思', () => {
  it('每人都有诚恳思记录', () => {
    for (const key of Object.keys(R8D1430)) {
      const v = r8d1430Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1430Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1430)[0]
    const v = r8d1430Of(key)!
    v.text = '污染'
    expect(r8d1430Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1430Of(bad)).toBeNull()
      expect(r8d1430Line(bad)).toBe('')
      expect(r8d1430Level(bad)).toBe(0)
      expect(isR8D1430(bad)).toBe(false)
    }
  })

  it('r8d1430Ids 与表键一致', () => {
    expect(r8d1430Ids()).toEqual(Object.keys(R8D1430))
  })

  it('r8d1430Level / isR8D1430 一致', () => {
    for (const key of Object.keys(R8D1430)) expect(r8d1430Level(key)).toBe(r8d1430Of(key)!.level)
    const hit = Object.keys(R8D1430).find((k) => r8d1430Level(k) >= 5)!
    expect(isR8D1430(hit)).toBe(true)
    expect(isR8D1430('nope')).toBe(false)
  })

  it('r8d1430Line 含文字', () => {
    const key = Object.keys(R8D1430)[0]
    expect(r8d1430Line(key)).toContain(r8d1430Of(key)!.text)
  })
})
