import { describe, it, expect } from 'vitest'
import { R8D2725, r8d2725Of, r8d2725Line, r8d2725Level, isR8D2725, r8d2725Ids } from '../shared/social/npcR8d2725'

describe('NPC 耐心朗', () => {
  it('每人都有耐心朗记录', () => {
    for (const key of Object.keys(R8D2725)) {
      const v = r8d2725Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2725Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2725)[0]
    const v = r8d2725Of(key)!
    v.text = '污染'
    expect(r8d2725Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2725Of(bad)).toBeNull()
      expect(r8d2725Line(bad)).toBe('')
      expect(r8d2725Level(bad)).toBe(0)
      expect(isR8D2725(bad)).toBe(false)
    }
  })

  it('r8d2725Ids 与表键一致', () => {
    expect(r8d2725Ids()).toEqual(Object.keys(R8D2725))
  })

  it('r8d2725Level / isR8D2725 一致', () => {
    for (const key of Object.keys(R8D2725)) expect(r8d2725Level(key)).toBe(r8d2725Of(key)!.level)
    const hit = Object.keys(R8D2725).find((k) => r8d2725Level(k) >= 5)!
    expect(isR8D2725(hit)).toBe(true)
    expect(isR8D2725('nope')).toBe(false)
  })

  it('r8d2725Line 含文字', () => {
    const key = Object.keys(R8D2725)[0]
    expect(r8d2725Line(key)).toContain(r8d2725Of(key)!.text)
  })
})
