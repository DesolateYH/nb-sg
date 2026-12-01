import { describe, it, expect } from 'vitest'
import { R8D2197, r8d2197Of, r8d2197Line, r8d2197Level, isR8D2197, r8d2197Ids } from '../shared/social/npcR8d2197'

describe('NPC 恒心姿', () => {
  it('每人都有恒心姿记录', () => {
    for (const key of Object.keys(R8D2197)) {
      const v = r8d2197Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2197Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2197)[0]
    const v = r8d2197Of(key)!
    v.text = '污染'
    expect(r8d2197Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2197Of(bad)).toBeNull()
      expect(r8d2197Line(bad)).toBe('')
      expect(r8d2197Level(bad)).toBe(0)
      expect(isR8D2197(bad)).toBe(false)
    }
  })

  it('r8d2197Ids 与表键一致', () => {
    expect(r8d2197Ids()).toEqual(Object.keys(R8D2197))
  })

  it('r8d2197Level / isR8D2197 一致', () => {
    for (const key of Object.keys(R8D2197)) expect(r8d2197Level(key)).toBe(r8d2197Of(key)!.level)
    const hit = Object.keys(R8D2197).find((k) => r8d2197Level(k) >= 2)!
    expect(isR8D2197(hit)).toBe(true)
    expect(isR8D2197('nope')).toBe(false)
  })

  it('r8d2197Line 含文字', () => {
    const key = Object.keys(R8D2197)[0]
    expect(r8d2197Line(key)).toContain(r8d2197Of(key)!.text)
  })
})
