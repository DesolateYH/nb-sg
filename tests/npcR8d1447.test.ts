import { describe, it, expect } from 'vitest'
import { R8D1447, r8d1447Of, r8d1447Line, r8d1447Level, isR8D1447, r8d1447Ids } from '../shared/social/npcR8d1447'

describe('NPC 精明思', () => {
  it('每人都有精明思记录', () => {
    for (const key of Object.keys(R8D1447)) {
      const v = r8d1447Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1447Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1447)[0]
    const v = r8d1447Of(key)!
    v.text = '污染'
    expect(r8d1447Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1447Of(bad)).toBeNull()
      expect(r8d1447Line(bad)).toBe('')
      expect(r8d1447Level(bad)).toBe(0)
      expect(isR8D1447(bad)).toBe(false)
    }
  })

  it('r8d1447Ids 与表键一致', () => {
    expect(r8d1447Ids()).toEqual(Object.keys(R8D1447))
  })

  it('r8d1447Level / isR8D1447 一致', () => {
    for (const key of Object.keys(R8D1447)) expect(r8d1447Level(key)).toBe(r8d1447Of(key)!.level)
    const hit = Object.keys(R8D1447).find((k) => r8d1447Level(k) >= 2)!
    expect(isR8D1447(hit)).toBe(true)
    expect(isR8D1447('nope')).toBe(false)
  })

  it('r8d1447Line 含文字', () => {
    const key = Object.keys(R8D1447)[0]
    expect(r8d1447Line(key)).toContain(r8d1447Of(key)!.text)
  })
})
