import { describe, it, expect } from 'vitest'
import { R8D2496, r8d2496Of, r8d2496Line, r8d2496Level, isR8D2496, r8d2496Ids } from '../shared/social/npcR8d2496'

describe('NPC 专心魄', () => {
  it('每人都有专心魄记录', () => {
    for (const key of Object.keys(R8D2496)) {
      const v = r8d2496Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2496Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2496)[0]
    const v = r8d2496Of(key)!
    v.text = '污染'
    expect(r8d2496Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2496Of(bad)).toBeNull()
      expect(r8d2496Line(bad)).toBe('')
      expect(r8d2496Level(bad)).toBe(0)
      expect(isR8D2496(bad)).toBe(false)
    }
  })

  it('r8d2496Ids 与表键一致', () => {
    expect(r8d2496Ids()).toEqual(Object.keys(R8D2496))
  })

  it('r8d2496Level / isR8D2496 一致', () => {
    for (const key of Object.keys(R8D2496)) expect(r8d2496Level(key)).toBe(r8d2496Of(key)!.level)
    const hit = Object.keys(R8D2496).find((k) => r8d2496Level(k) >= 1)!
    expect(isR8D2496(hit)).toBe(true)
    expect(isR8D2496('nope')).toBe(false)
  })

  it('r8d2496Line 含文字', () => {
    const key = Object.keys(R8D2496)[0]
    expect(r8d2496Line(key)).toContain(r8d2496Of(key)!.text)
  })
})
