import { describe, it, expect } from 'vitest'
import { R8D0980, r8d0980Of, r8d0980Line, r8d0980Level, isR8D0980, r8d0980Ids } from '../shared/social/npcR8d0980'

describe('NPC 温柔锋', () => {
  it('每人都有温柔锋记录', () => {
    for (const key of Object.keys(R8D0980)) {
      const v = r8d0980Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0980Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0980)[0]
    const v = r8d0980Of(key)!
    v.text = '污染'
    expect(r8d0980Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0980Of(bad)).toBeNull()
      expect(r8d0980Line(bad)).toBe('')
      expect(r8d0980Level(bad)).toBe(0)
      expect(isR8D0980(bad)).toBe(false)
    }
  })

  it('r8d0980Ids 与表键一致', () => {
    expect(r8d0980Ids()).toEqual(Object.keys(R8D0980))
  })

  it('r8d0980Level / isR8D0980 一致', () => {
    for (const key of Object.keys(R8D0980)) expect(r8d0980Level(key)).toBe(r8d0980Of(key)!.level)
    const hit = Object.keys(R8D0980).find((k) => r8d0980Level(k) >= 5)!
    expect(isR8D0980(hit)).toBe(true)
    expect(isR8D0980('nope')).toBe(false)
  })

  it('r8d0980Line 含文字', () => {
    const key = Object.keys(R8D0980)[0]
    expect(r8d0980Line(key)).toContain(r8d0980Of(key)!.text)
  })
})
