import { describe, it, expect } from 'vitest'
import { R8D0447, r8d0447Of, r8d0447Line, r8d0447Level, isR8D0447, r8d0447Ids } from '../shared/social/npcR8d0447'

describe('NPC 精明气', () => {
  it('每人都有精明气记录', () => {
    for (const key of Object.keys(R8D0447)) {
      const v = r8d0447Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0447Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0447)[0]
    const v = r8d0447Of(key)!
    v.text = '污染'
    expect(r8d0447Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0447Of(bad)).toBeNull()
      expect(r8d0447Line(bad)).toBe('')
      expect(r8d0447Level(bad)).toBe(0)
      expect(isR8D0447(bad)).toBe(false)
    }
  })

  it('r8d0447Ids 与表键一致', () => {
    expect(r8d0447Ids()).toEqual(Object.keys(R8D0447))
  })

  it('r8d0447Level / isR8D0447 一致', () => {
    for (const key of Object.keys(R8D0447)) expect(r8d0447Level(key)).toBe(r8d0447Of(key)!.level)
    const hit = Object.keys(R8D0447).find((k) => r8d0447Level(k) >= 2)!
    expect(isR8D0447(hit)).toBe(true)
    expect(isR8D0447('nope')).toBe(false)
  })

  it('r8d0447Line 含文字', () => {
    const key = Object.keys(R8D0447)[0]
    expect(r8d0447Line(key)).toContain(r8d0447Of(key)!.text)
  })
})
