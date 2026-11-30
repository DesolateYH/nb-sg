import { describe, it, expect } from 'vitest'
import { R8D1197, r8d1197Of, r8d1197Line, r8d1197Level, isR8D1197, r8d1197Ids } from '../shared/social/npcR8d1197'

describe('NPC 恒心情', () => {
  it('每人都有恒心情记录', () => {
    for (const key of Object.keys(R8D1197)) {
      const v = r8d1197Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1197Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1197)[0]
    const v = r8d1197Of(key)!
    v.text = '污染'
    expect(r8d1197Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1197Of(bad)).toBeNull()
      expect(r8d1197Line(bad)).toBe('')
      expect(r8d1197Level(bad)).toBe(0)
      expect(isR8D1197(bad)).toBe(false)
    }
  })

  it('r8d1197Ids 与表键一致', () => {
    expect(r8d1197Ids()).toEqual(Object.keys(R8D1197))
  })

  it('r8d1197Level / isR8D1197 一致', () => {
    for (const key of Object.keys(R8D1197)) expect(r8d1197Level(key)).toBe(r8d1197Of(key)!.level)
    const hit = Object.keys(R8D1197).find((k) => r8d1197Level(k) >= 2)!
    expect(isR8D1197(hit)).toBe(true)
    expect(isR8D1197('nope')).toBe(false)
  })

  it('r8d1197Line 含文字', () => {
    const key = Object.keys(R8D1197)[0]
    expect(r8d1197Line(key)).toContain(r8d1197Of(key)!.text)
  })
})
