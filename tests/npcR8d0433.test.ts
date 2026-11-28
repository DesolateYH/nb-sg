import { describe, it, expect } from 'vitest'
import { R8D0433, r8d0433Of, r8d0433Line, r8d0433Level, isR8D0433, r8d0433Ids } from '../shared/social/npcR8d0433'

describe('NPC 开朗气', () => {
  it('每人都有开朗气记录', () => {
    for (const key of Object.keys(R8D0433)) {
      const v = r8d0433Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0433Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0433)[0]
    const v = r8d0433Of(key)!
    v.text = '污染'
    expect(r8d0433Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0433Of(bad)).toBeNull()
      expect(r8d0433Line(bad)).toBe('')
      expect(r8d0433Level(bad)).toBe(0)
      expect(isR8D0433(bad)).toBe(false)
    }
  })

  it('r8d0433Ids 与表键一致', () => {
    expect(r8d0433Ids()).toEqual(Object.keys(R8D0433))
  })

  it('r8d0433Level / isR8D0433 一致', () => {
    for (const key of Object.keys(R8D0433)) expect(r8d0433Level(key)).toBe(r8d0433Of(key)!.level)
    const hit = Object.keys(R8D0433).find((k) => r8d0433Level(k) >= 3)!
    expect(isR8D0433(hit)).toBe(true)
    expect(isR8D0433('nope')).toBe(false)
  })

  it('r8d0433Line 含文字', () => {
    const key = Object.keys(R8D0433)[0]
    expect(r8d0433Line(key)).toContain(r8d0433Of(key)!.text)
  })
})
