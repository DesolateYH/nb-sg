import { describe, it, expect } from 'vitest'
import { R8D1292, r8d1292Of, r8d1292Line, r8d1292Level, isR8D1292, r8d1292Ids } from '../shared/social/npcR8d1292'

describe('NPC 担当意', () => {
  it('每人都有担当意记录', () => {
    for (const key of Object.keys(R8D1292)) {
      const v = r8d1292Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1292Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1292)[0]
    const v = r8d1292Of(key)!
    v.text = '污染'
    expect(r8d1292Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1292Of(bad)).toBeNull()
      expect(r8d1292Line(bad)).toBe('')
      expect(r8d1292Level(bad)).toBe(0)
      expect(isR8D1292(bad)).toBe(false)
    }
  })

  it('r8d1292Ids 与表键一致', () => {
    expect(r8d1292Ids()).toEqual(Object.keys(R8D1292))
  })

  it('r8d1292Level / isR8D1292 一致', () => {
    for (const key of Object.keys(R8D1292)) expect(r8d1292Level(key)).toBe(r8d1292Of(key)!.level)
    const hit = Object.keys(R8D1292).find((k) => r8d1292Level(k) >= 2)!
    expect(isR8D1292(hit)).toBe(true)
    expect(isR8D1292('nope')).toBe(false)
  })

  it('r8d1292Line 含文字', () => {
    const key = Object.keys(R8D1292)[0]
    expect(r8d1292Line(key)).toContain(r8d1292Of(key)!.text)
  })
})
