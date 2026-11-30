import { describe, it, expect } from 'vitest'
import { R8D1822, r8d1822Of, r8d1822Line, r8d1822Level, isR8D1822, r8d1822Ids } from '../shared/social/npcR8d1822'

describe('NPC 严谨格', () => {
  it('每人都有严谨格记录', () => {
    for (const key of Object.keys(R8D1822)) {
      const v = r8d1822Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1822Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1822)[0]
    const v = r8d1822Of(key)!
    v.text = '污染'
    expect(r8d1822Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1822Of(bad)).toBeNull()
      expect(r8d1822Line(bad)).toBe('')
      expect(r8d1822Level(bad)).toBe(0)
      expect(isR8D1822(bad)).toBe(false)
    }
  })

  it('r8d1822Ids 与表键一致', () => {
    expect(r8d1822Ids()).toEqual(Object.keys(R8D1822))
  })

  it('r8d1822Level / isR8D1822 一致', () => {
    for (const key of Object.keys(R8D1822)) expect(r8d1822Level(key)).toBe(r8d1822Of(key)!.level)
    const hit = Object.keys(R8D1822).find((k) => r8d1822Level(k) >= 2)!
    expect(isR8D1822(hit)).toBe(true)
    expect(isR8D1822('nope')).toBe(false)
  })

  it('r8d1822Line 含文字', () => {
    const key = Object.keys(R8D1822)[0]
    expect(r8d1822Line(key)).toContain(r8d1822Of(key)!.text)
  })
})
