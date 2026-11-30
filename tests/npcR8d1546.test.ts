import { describe, it, expect } from 'vitest'
import { R8D1546, r8d1546Of, r8d1546Line, r8d1546Level, isR8D1546, r8d1546Ids } from '../shared/social/npcR8d1546'

describe('NPC 机警见', () => {
  it('每人都有机警见记录', () => {
    for (const key of Object.keys(R8D1546)) {
      const v = r8d1546Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1546Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1546)[0]
    const v = r8d1546Of(key)!
    v.text = '污染'
    expect(r8d1546Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1546Of(bad)).toBeNull()
      expect(r8d1546Line(bad)).toBe('')
      expect(r8d1546Level(bad)).toBe(0)
      expect(isR8D1546(bad)).toBe(false)
    }
  })

  it('r8d1546Ids 与表键一致', () => {
    expect(r8d1546Ids()).toEqual(Object.keys(R8D1546))
  })

  it('r8d1546Level / isR8D1546 一致', () => {
    for (const key of Object.keys(R8D1546)) expect(r8d1546Level(key)).toBe(r8d1546Of(key)!.level)
    const hit = Object.keys(R8D1546).find((k) => r8d1546Level(k) >= 1)!
    expect(isR8D1546(hit)).toBe(true)
    expect(isR8D1546('nope')).toBe(false)
  })

  it('r8d1546Line 含文字', () => {
    const key = Object.keys(R8D1546)[0]
    expect(r8d1546Line(key)).toContain(r8d1546Of(key)!.text)
  })
})
