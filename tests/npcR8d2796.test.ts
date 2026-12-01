import { describe, it, expect } from 'vitest'
import { R8D2796, r8d2796Of, r8d2796Line, r8d2796Level, isR8D2796, r8d2796Ids } from '../shared/social/npcR8d2796'

describe('NPC 专心朗', () => {
  it('每人都有专心朗记录', () => {
    for (const key of Object.keys(R8D2796)) {
      const v = r8d2796Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2796Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2796)[0]
    const v = r8d2796Of(key)!
    v.text = '污染'
    expect(r8d2796Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2796Of(bad)).toBeNull()
      expect(r8d2796Line(bad)).toBe('')
      expect(r8d2796Level(bad)).toBe(0)
      expect(isR8D2796(bad)).toBe(false)
    }
  })

  it('r8d2796Ids 与表键一致', () => {
    expect(r8d2796Ids()).toEqual(Object.keys(R8D2796))
  })

  it('r8d2796Level / isR8D2796 一致', () => {
    for (const key of Object.keys(R8D2796)) expect(r8d2796Level(key)).toBe(r8d2796Of(key)!.level)
    const hit = Object.keys(R8D2796).find((k) => r8d2796Level(k) >= 1)!
    expect(isR8D2796(hit)).toBe(true)
    expect(isR8D2796('nope')).toBe(false)
  })

  it('r8d2796Line 含文字', () => {
    const key = Object.keys(R8D2796)[0]
    expect(r8d2796Line(key)).toContain(r8d2796Of(key)!.text)
  })
})
