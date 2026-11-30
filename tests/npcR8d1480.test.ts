import { describe, it, expect } from 'vitest'
import { R8D1480, r8d1480Of, r8d1480Line, r8d1480Level, isR8D1480, r8d1480Ids } from '../shared/social/npcR8d1480'

describe('NPC 温柔思', () => {
  it('每人都有温柔思记录', () => {
    for (const key of Object.keys(R8D1480)) {
      const v = r8d1480Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1480Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1480)[0]
    const v = r8d1480Of(key)!
    v.text = '污染'
    expect(r8d1480Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1480Of(bad)).toBeNull()
      expect(r8d1480Line(bad)).toBe('')
      expect(r8d1480Level(bad)).toBe(0)
      expect(isR8D1480(bad)).toBe(false)
    }
  })

  it('r8d1480Ids 与表键一致', () => {
    expect(r8d1480Ids()).toEqual(Object.keys(R8D1480))
  })

  it('r8d1480Level / isR8D1480 一致', () => {
    for (const key of Object.keys(R8D1480)) expect(r8d1480Level(key)).toBe(r8d1480Of(key)!.level)
    const hit = Object.keys(R8D1480).find((k) => r8d1480Level(k) >= 5)!
    expect(isR8D1480(hit)).toBe(true)
    expect(isR8D1480('nope')).toBe(false)
  })

  it('r8d1480Line 含文字', () => {
    const key = Object.keys(R8D1480)[0]
    expect(r8d1480Line(key)).toContain(r8d1480Of(key)!.text)
  })
})
