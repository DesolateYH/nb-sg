import { describe, it, expect } from 'vitest'
import { R8D1845, r8d1845Of, r8d1845Line, r8d1845Level, isR8D1845, r8d1845Ids } from '../shared/social/npcR8d1845'

describe('NPC 警觉格', () => {
  it('每人都有警觉格记录', () => {
    for (const key of Object.keys(R8D1845)) {
      const v = r8d1845Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1845Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1845)[0]
    const v = r8d1845Of(key)!
    v.text = '污染'
    expect(r8d1845Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1845Of(bad)).toBeNull()
      expect(r8d1845Line(bad)).toBe('')
      expect(r8d1845Level(bad)).toBe(0)
      expect(isR8D1845(bad)).toBe(false)
    }
  })

  it('r8d1845Ids 与表键一致', () => {
    expect(r8d1845Ids()).toEqual(Object.keys(R8D1845))
  })

  it('r8d1845Level / isR8D1845 一致', () => {
    for (const key of Object.keys(R8D1845)) expect(r8d1845Level(key)).toBe(r8d1845Of(key)!.level)
    const hit = Object.keys(R8D1845).find((k) => r8d1845Level(k) >= 5)!
    expect(isR8D1845(hit)).toBe(true)
    expect(isR8D1845('nope')).toBe(false)
  })

  it('r8d1845Line 含文字', () => {
    const key = Object.keys(R8D1845)[0]
    expect(r8d1845Line(key)).toContain(r8d1845Of(key)!.text)
  })
})
