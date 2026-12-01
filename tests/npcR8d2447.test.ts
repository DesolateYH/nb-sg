import { describe, it, expect } from 'vitest'
import { R8D2447, r8d2447Of, r8d2447Line, r8d2447Level, isR8D2447, r8d2447Ids } from '../shared/social/npcR8d2447'

describe('NPC 精明魄', () => {
  it('每人都有精明魄记录', () => {
    for (const key of Object.keys(R8D2447)) {
      const v = r8d2447Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2447Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2447)[0]
    const v = r8d2447Of(key)!
    v.text = '污染'
    expect(r8d2447Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2447Of(bad)).toBeNull()
      expect(r8d2447Line(bad)).toBe('')
      expect(r8d2447Level(bad)).toBe(0)
      expect(isR8D2447(bad)).toBe(false)
    }
  })

  it('r8d2447Ids 与表键一致', () => {
    expect(r8d2447Ids()).toEqual(Object.keys(R8D2447))
  })

  it('r8d2447Level / isR8D2447 一致', () => {
    for (const key of Object.keys(R8D2447)) expect(r8d2447Level(key)).toBe(r8d2447Of(key)!.level)
    const hit = Object.keys(R8D2447).find((k) => r8d2447Level(k) >= 2)!
    expect(isR8D2447(hit)).toBe(true)
    expect(isR8D2447('nope')).toBe(false)
  })

  it('r8d2447Line 含文字', () => {
    const key = Object.keys(R8D2447)[0]
    expect(r8d2447Line(key)).toContain(r8d2447Of(key)!.text)
  })
})
