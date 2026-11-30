import { describe, it, expect } from 'vitest'
import { R8D1312, r8d1312Of, r8d1312Line, r8d1312Level, isR8D1312, r8d1312Ids } from '../shared/social/npcR8d1312'

describe('NPC 镇定念', () => {
  it('每人都有镇定念记录', () => {
    for (const key of Object.keys(R8D1312)) {
      const v = r8d1312Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1312Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1312)[0]
    const v = r8d1312Of(key)!
    v.text = '污染'
    expect(r8d1312Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1312Of(bad)).toBeNull()
      expect(r8d1312Line(bad)).toBe('')
      expect(r8d1312Level(bad)).toBe(0)
      expect(isR8D1312(bad)).toBe(false)
    }
  })

  it('r8d1312Ids 与表键一致', () => {
    expect(r8d1312Ids()).toEqual(Object.keys(R8D1312))
  })

  it('r8d1312Level / isR8D1312 一致', () => {
    for (const key of Object.keys(R8D1312)) expect(r8d1312Level(key)).toBe(r8d1312Of(key)!.level)
    const hit = Object.keys(R8D1312).find((k) => r8d1312Level(k) >= 2)!
    expect(isR8D1312(hit)).toBe(true)
    expect(isR8D1312('nope')).toBe(false)
  })

  it('r8d1312Line 含文字', () => {
    const key = Object.keys(R8D1312)[0]
    expect(r8d1312Line(key)).toContain(r8d1312Of(key)!.text)
  })
})
