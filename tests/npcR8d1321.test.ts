import { describe, it, expect } from 'vitest'
import { R8D1321, r8d1321Of, r8d1321Line, r8d1321Level, isR8D1321, r8d1321Ids } from '../shared/social/npcR8d1321'

describe('NPC 认真念', () => {
  it('每人都有认真念记录', () => {
    for (const key of Object.keys(R8D1321)) {
      const v = r8d1321Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1321Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1321)[0]
    const v = r8d1321Of(key)!
    v.text = '污染'
    expect(r8d1321Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1321Of(bad)).toBeNull()
      expect(r8d1321Line(bad)).toBe('')
      expect(r8d1321Level(bad)).toBe(0)
      expect(isR8D1321(bad)).toBe(false)
    }
  })

  it('r8d1321Ids 与表键一致', () => {
    expect(r8d1321Ids()).toEqual(Object.keys(R8D1321))
  })

  it('r8d1321Level / isR8D1321 一致', () => {
    for (const key of Object.keys(R8D1321)) expect(r8d1321Level(key)).toBe(r8d1321Of(key)!.level)
    const hit = Object.keys(R8D1321).find((k) => r8d1321Level(k) >= 1)!
    expect(isR8D1321(hit)).toBe(true)
    expect(isR8D1321('nope')).toBe(false)
  })

  it('r8d1321Line 含文字', () => {
    const key = Object.keys(R8D1321)[0]
    expect(r8d1321Line(key)).toContain(r8d1321Of(key)!.text)
  })
})
