import { describe, it, expect } from 'vitest'
import { R8D2778, r8d2778Of, r8d2778Line, r8d2778Level, isR8D2778, r8d2778Ids } from '../shared/social/npcR8d2778'

describe('NPC 真诚朗', () => {
  it('每人都有真诚朗记录', () => {
    for (const key of Object.keys(R8D2778)) {
      const v = r8d2778Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2778Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2778)[0]
    const v = r8d2778Of(key)!
    v.text = '污染'
    expect(r8d2778Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2778Of(bad)).toBeNull()
      expect(r8d2778Line(bad)).toBe('')
      expect(r8d2778Level(bad)).toBe(0)
      expect(isR8D2778(bad)).toBe(false)
    }
  })

  it('r8d2778Ids 与表键一致', () => {
    expect(r8d2778Ids()).toEqual(Object.keys(R8D2778))
  })

  it('r8d2778Level / isR8D2778 一致', () => {
    for (const key of Object.keys(R8D2778)) expect(r8d2778Level(key)).toBe(r8d2778Of(key)!.level)
    const hit = Object.keys(R8D2778).find((k) => r8d2778Level(k) >= 3)!
    expect(isR8D2778(hit)).toBe(true)
    expect(isR8D2778('nope')).toBe(false)
  })

  it('r8d2778Line 含文字', () => {
    const key = Object.keys(R8D2778)[0]
    expect(r8d2778Line(key)).toContain(r8d2778Of(key)!.text)
  })
})
