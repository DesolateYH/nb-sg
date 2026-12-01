import { describe, it, expect } from 'vitest'
import { R8D2179, r8d2179Of, r8d2179Line, r8d2179Level, isR8D2179, r8d2179Ids } from '../shared/social/npcR8d2179'

describe('NPC 细腻姿', () => {
  it('每人都有细腻姿记录', () => {
    for (const key of Object.keys(R8D2179)) {
      const v = r8d2179Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2179Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2179)[0]
    const v = r8d2179Of(key)!
    v.text = '污染'
    expect(r8d2179Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2179Of(bad)).toBeNull()
      expect(r8d2179Line(bad)).toBe('')
      expect(r8d2179Level(bad)).toBe(0)
      expect(isR8D2179(bad)).toBe(false)
    }
  })

  it('r8d2179Ids 与表键一致', () => {
    expect(r8d2179Ids()).toEqual(Object.keys(R8D2179))
  })

  it('r8d2179Level / isR8D2179 一致', () => {
    for (const key of Object.keys(R8D2179)) expect(r8d2179Level(key)).toBe(r8d2179Of(key)!.level)
    const hit = Object.keys(R8D2179).find((k) => r8d2179Level(k) >= 4)!
    expect(isR8D2179(hit)).toBe(true)
    expect(isR8D2179('nope')).toBe(false)
  })

  it('r8d2179Line 含文字', () => {
    const key = Object.keys(R8D2179)[0]
    expect(r8d2179Line(key)).toContain(r8d2179Of(key)!.text)
  })
})
