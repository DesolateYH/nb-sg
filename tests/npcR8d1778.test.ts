import { describe, it, expect } from 'vitest'
import { R8D1778, r8d1778Of, r8d1778Line, r8d1778Level, isR8D1778, r8d1778Ids } from '../shared/social/npcR8d1778'

describe('NPC 真诚品', () => {
  it('每人都有真诚品记录', () => {
    for (const key of Object.keys(R8D1778)) {
      const v = r8d1778Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1778Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1778)[0]
    const v = r8d1778Of(key)!
    v.text = '污染'
    expect(r8d1778Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1778Of(bad)).toBeNull()
      expect(r8d1778Line(bad)).toBe('')
      expect(r8d1778Level(bad)).toBe(0)
      expect(isR8D1778(bad)).toBe(false)
    }
  })

  it('r8d1778Ids 与表键一致', () => {
    expect(r8d1778Ids()).toEqual(Object.keys(R8D1778))
  })

  it('r8d1778Level / isR8D1778 一致', () => {
    for (const key of Object.keys(R8D1778)) expect(r8d1778Level(key)).toBe(r8d1778Of(key)!.level)
    const hit = Object.keys(R8D1778).find((k) => r8d1778Level(k) >= 3)!
    expect(isR8D1778(hit)).toBe(true)
    expect(isR8D1778('nope')).toBe(false)
  })

  it('r8d1778Line 含文字', () => {
    const key = Object.keys(R8D1778)[0]
    expect(r8d1778Line(key)).toContain(r8d1778Of(key)!.text)
  })
})
