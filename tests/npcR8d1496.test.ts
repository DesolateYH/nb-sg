import { describe, it, expect } from 'vitest'
import { R8D1496, r8d1496Of, r8d1496Line, r8d1496Level, isR8D1496, r8d1496Ids } from '../shared/social/npcR8d1496'

describe('NPC 专心思', () => {
  it('每人都有专心思记录', () => {
    for (const key of Object.keys(R8D1496)) {
      const v = r8d1496Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1496Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1496)[0]
    const v = r8d1496Of(key)!
    v.text = '污染'
    expect(r8d1496Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1496Of(bad)).toBeNull()
      expect(r8d1496Line(bad)).toBe('')
      expect(r8d1496Level(bad)).toBe(0)
      expect(isR8D1496(bad)).toBe(false)
    }
  })

  it('r8d1496Ids 与表键一致', () => {
    expect(r8d1496Ids()).toEqual(Object.keys(R8D1496))
  })

  it('r8d1496Level / isR8D1496 一致', () => {
    for (const key of Object.keys(R8D1496)) expect(r8d1496Level(key)).toBe(r8d1496Of(key)!.level)
    const hit = Object.keys(R8D1496).find((k) => r8d1496Level(k) >= 1)!
    expect(isR8D1496(hit)).toBe(true)
    expect(isR8D1496('nope')).toBe(false)
  })

  it('r8d1496Line 含文字', () => {
    const key = Object.keys(R8D1496)[0]
    expect(r8d1496Line(key)).toContain(r8d1496Of(key)!.text)
  })
})
