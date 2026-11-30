import { describe, it, expect } from 'vitest'
import { R8D2071, r8d2071Of, r8d2071Line, r8d2071Level, isR8D2071, r8d2071Ids } from '../shared/social/npcR8d2071'

describe('NPC 大胆风', () => {
  it('每人都有大胆风记录', () => {
    for (const key of Object.keys(R8D2071)) {
      const v = r8d2071Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2071Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2071)[0]
    const v = r8d2071Of(key)!
    v.text = '污染'
    expect(r8d2071Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2071Of(bad)).toBeNull()
      expect(r8d2071Line(bad)).toBe('')
      expect(r8d2071Level(bad)).toBe(0)
      expect(isR8D2071(bad)).toBe(false)
    }
  })

  it('r8d2071Ids 与表键一致', () => {
    expect(r8d2071Ids()).toEqual(Object.keys(R8D2071))
  })

  it('r8d2071Level / isR8D2071 一致', () => {
    for (const key of Object.keys(R8D2071)) expect(r8d2071Level(key)).toBe(r8d2071Of(key)!.level)
    const hit = Object.keys(R8D2071).find((k) => r8d2071Level(k) >= 1)!
    expect(isR8D2071(hit)).toBe(true)
    expect(isR8D2071('nope')).toBe(false)
  })

  it('r8d2071Line 含文字', () => {
    const key = Object.keys(R8D2071)[0]
    expect(r8d2071Line(key)).toContain(r8d2071Of(key)!.text)
  })
})
