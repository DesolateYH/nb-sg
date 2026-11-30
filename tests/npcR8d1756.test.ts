import { describe, it, expect } from 'vitest'
import { R8D1756, r8d1756Of, r8d1756Line, r8d1756Level, isR8D1756, r8d1756Ids } from '../shared/social/npcR8d1756'

describe('NPC 仁厚品', () => {
  it('每人都有仁厚品记录', () => {
    for (const key of Object.keys(R8D1756)) {
      const v = r8d1756Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1756Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1756)[0]
    const v = r8d1756Of(key)!
    v.text = '污染'
    expect(r8d1756Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1756Of(bad)).toBeNull()
      expect(r8d1756Line(bad)).toBe('')
      expect(r8d1756Level(bad)).toBe(0)
      expect(isR8D1756(bad)).toBe(false)
    }
  })

  it('r8d1756Ids 与表键一致', () => {
    expect(r8d1756Ids()).toEqual(Object.keys(R8D1756))
  })

  it('r8d1756Level / isR8D1756 一致', () => {
    for (const key of Object.keys(R8D1756)) expect(r8d1756Level(key)).toBe(r8d1756Of(key)!.level)
    const hit = Object.keys(R8D1756).find((k) => r8d1756Level(k) >= 1)!
    expect(isR8D1756(hit)).toBe(true)
    expect(isR8D1756('nope')).toBe(false)
  })

  it('r8d1756Line 含文字', () => {
    const key = Object.keys(R8D1756)[0]
    expect(r8d1756Line(key)).toContain(r8d1756Of(key)!.text)
  })
})
