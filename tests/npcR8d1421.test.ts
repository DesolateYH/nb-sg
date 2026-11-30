import { describe, it, expect } from 'vitest'
import { R8D1421, r8d1421Of, r8d1421Line, r8d1421Level, isR8D1421, r8d1421Ids } from '../shared/social/npcR8d1421'

describe('NPC 认真思', () => {
  it('每人都有认真思记录', () => {
    for (const key of Object.keys(R8D1421)) {
      const v = r8d1421Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1421Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1421)[0]
    const v = r8d1421Of(key)!
    v.text = '污染'
    expect(r8d1421Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1421Of(bad)).toBeNull()
      expect(r8d1421Line(bad)).toBe('')
      expect(r8d1421Level(bad)).toBe(0)
      expect(isR8D1421(bad)).toBe(false)
    }
  })

  it('r8d1421Ids 与表键一致', () => {
    expect(r8d1421Ids()).toEqual(Object.keys(R8D1421))
  })

  it('r8d1421Level / isR8D1421 一致', () => {
    for (const key of Object.keys(R8D1421)) expect(r8d1421Level(key)).toBe(r8d1421Of(key)!.level)
    const hit = Object.keys(R8D1421).find((k) => r8d1421Level(k) >= 1)!
    expect(isR8D1421(hit)).toBe(true)
    expect(isR8D1421('nope')).toBe(false)
  })

  it('r8d1421Line 含文字', () => {
    const key = Object.keys(R8D1421)[0]
    expect(r8d1421Line(key)).toContain(r8d1421Of(key)!.text)
  })
})
