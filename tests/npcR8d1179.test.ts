import { describe, it, expect } from 'vitest'
import { R8D1179, r8d1179Of, r8d1179Line, r8d1179Level, isR8D1179, r8d1179Ids } from '../shared/social/npcR8d1179'

describe('NPC 细腻情', () => {
  it('每人都有细腻情记录', () => {
    for (const key of Object.keys(R8D1179)) {
      const v = r8d1179Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1179Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1179)[0]
    const v = r8d1179Of(key)!
    v.text = '污染'
    expect(r8d1179Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1179Of(bad)).toBeNull()
      expect(r8d1179Line(bad)).toBe('')
      expect(r8d1179Level(bad)).toBe(0)
      expect(isR8D1179(bad)).toBe(false)
    }
  })

  it('r8d1179Ids 与表键一致', () => {
    expect(r8d1179Ids()).toEqual(Object.keys(R8D1179))
  })

  it('r8d1179Level / isR8D1179 一致', () => {
    for (const key of Object.keys(R8D1179)) expect(r8d1179Level(key)).toBe(r8d1179Of(key)!.level)
    const hit = Object.keys(R8D1179).find((k) => r8d1179Level(k) >= 4)!
    expect(isR8D1179(hit)).toBe(true)
    expect(isR8D1179('nope')).toBe(false)
  })

  it('r8d1179Line 含文字', () => {
    const key = Object.keys(R8D1179)[0]
    expect(r8d1179Line(key)).toContain(r8d1179Of(key)!.text)
  })
})
