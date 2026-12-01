import { describe, it, expect } from 'vitest'
import { R8D2567, r8d2567Of, r8d2567Line, r8d2567Level, isR8D2567, r8d2567Ids } from '../shared/social/npcR8d2567'

describe('NPC 自立锐', () => {
  it('每人都有自立锐记录', () => {
    for (const key of Object.keys(R8D2567)) {
      const v = r8d2567Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2567Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2567)[0]
    const v = r8d2567Of(key)!
    v.text = '污染'
    expect(r8d2567Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2567Of(bad)).toBeNull()
      expect(r8d2567Line(bad)).toBe('')
      expect(r8d2567Level(bad)).toBe(0)
      expect(isR8D2567(bad)).toBe(false)
    }
  })

  it('r8d2567Ids 与表键一致', () => {
    expect(r8d2567Ids()).toEqual(Object.keys(R8D2567))
  })

  it('r8d2567Level / isR8D2567 一致', () => {
    for (const key of Object.keys(R8D2567)) expect(r8d2567Level(key)).toBe(r8d2567Of(key)!.level)
    const hit = Object.keys(R8D2567).find((k) => r8d2567Level(k) >= 2)!
    expect(isR8D2567(hit)).toBe(true)
    expect(isR8D2567('nope')).toBe(false)
  })

  it('r8d2567Line 含文字', () => {
    const key = Object.keys(R8D2567)[0]
    expect(r8d2567Line(key)).toContain(r8d2567Of(key)!.text)
  })
})
