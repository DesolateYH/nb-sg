import { describe, it, expect } from 'vitest'
import { R8D1391, r8d1391Of, r8d1391Line, r8d1391Level, isR8D1391, r8d1391Ids } from '../shared/social/npcR8d1391'

describe('NPC 负责念', () => {
  it('每人都有负责念记录', () => {
    for (const key of Object.keys(R8D1391)) {
      const v = r8d1391Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1391Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1391)[0]
    const v = r8d1391Of(key)!
    v.text = '污染'
    expect(r8d1391Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1391Of(bad)).toBeNull()
      expect(r8d1391Line(bad)).toBe('')
      expect(r8d1391Level(bad)).toBe(0)
      expect(isR8D1391(bad)).toBe(false)
    }
  })

  it('r8d1391Ids 与表键一致', () => {
    expect(r8d1391Ids()).toEqual(Object.keys(R8D1391))
  })

  it('r8d1391Level / isR8D1391 一致', () => {
    for (const key of Object.keys(R8D1391)) expect(r8d1391Level(key)).toBe(r8d1391Of(key)!.level)
    const hit = Object.keys(R8D1391).find((k) => r8d1391Level(k) >= 1)!
    expect(isR8D1391(hit)).toBe(true)
    expect(isR8D1391('nope')).toBe(false)
  })

  it('r8d1391Line 含文字', () => {
    const key = Object.keys(R8D1391)[0]
    expect(r8d1391Line(key)).toContain(r8d1391Of(key)!.text)
  })
})
