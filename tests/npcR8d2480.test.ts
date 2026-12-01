import { describe, it, expect } from 'vitest'
import { R8D2480, r8d2480Of, r8d2480Line, r8d2480Level, isR8D2480, r8d2480Ids } from '../shared/social/npcR8d2480'

describe('NPC 温柔魄', () => {
  it('每人都有温柔魄记录', () => {
    for (const key of Object.keys(R8D2480)) {
      const v = r8d2480Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2480Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2480)[0]
    const v = r8d2480Of(key)!
    v.text = '污染'
    expect(r8d2480Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2480Of(bad)).toBeNull()
      expect(r8d2480Line(bad)).toBe('')
      expect(r8d2480Level(bad)).toBe(0)
      expect(isR8D2480(bad)).toBe(false)
    }
  })

  it('r8d2480Ids 与表键一致', () => {
    expect(r8d2480Ids()).toEqual(Object.keys(R8D2480))
  })

  it('r8d2480Level / isR8D2480 一致', () => {
    for (const key of Object.keys(R8D2480)) expect(r8d2480Level(key)).toBe(r8d2480Of(key)!.level)
    const hit = Object.keys(R8D2480).find((k) => r8d2480Level(k) >= 5)!
    expect(isR8D2480(hit)).toBe(true)
    expect(isR8D2480('nope')).toBe(false)
  })

  it('r8d2480Line 含文字', () => {
    const key = Object.keys(R8D2480)[0]
    expect(r8d2480Line(key)).toContain(r8d2480Of(key)!.text)
  })
})
