import { describe, it, expect } from 'vitest'
import { R8D0312, r8d0312Of, r8d0312Line, r8d0312Level, isR8D0312, r8d0312Ids } from '../shared/social/npcR8d0312'

describe('NPC 镇定心', () => {
  it('每人都有镇定心记录', () => {
    for (const key of Object.keys(R8D0312)) {
      const v = r8d0312Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0312Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0312)[0]
    const v = r8d0312Of(key)!
    v.text = '污染'
    expect(r8d0312Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0312Of(bad)).toBeNull()
      expect(r8d0312Line(bad)).toBe('')
      expect(r8d0312Level(bad)).toBe(0)
      expect(isR8D0312(bad)).toBe(false)
    }
  })

  it('r8d0312Ids 与表键一致', () => {
    expect(r8d0312Ids()).toEqual(Object.keys(R8D0312))
  })

  it('r8d0312Level / isR8D0312 一致', () => {
    for (const key of Object.keys(R8D0312)) expect(r8d0312Level(key)).toBe(r8d0312Of(key)!.level)
    const hit = Object.keys(R8D0312).find((k) => r8d0312Level(k) >= 2)!
    expect(isR8D0312(hit)).toBe(true)
    expect(isR8D0312('nope')).toBe(false)
  })

  it('r8d0312Line 含文字', () => {
    const key = Object.keys(R8D0312)[0]
    expect(r8d0312Line(key)).toContain(r8d0312Of(key)!.text)
  })
})
