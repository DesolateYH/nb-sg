import { describe, it, expect } from 'vitest'
import { R8D2822, r8d2822Of, r8d2822Line, r8d2822Level, isR8D2822, r8d2822Ids } from '../shared/social/npcR8d2822'

describe('NPC 严谨肃', () => {
  it('每人都有严谨肃记录', () => {
    for (const key of Object.keys(R8D2822)) {
      const v = r8d2822Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2822Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2822)[0]
    const v = r8d2822Of(key)!
    v.text = '污染'
    expect(r8d2822Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2822Of(bad)).toBeNull()
      expect(r8d2822Line(bad)).toBe('')
      expect(r8d2822Level(bad)).toBe(0)
      expect(isR8D2822(bad)).toBe(false)
    }
  })

  it('r8d2822Ids 与表键一致', () => {
    expect(r8d2822Ids()).toEqual(Object.keys(R8D2822))
  })

  it('r8d2822Level / isR8D2822 一致', () => {
    for (const key of Object.keys(R8D2822)) expect(r8d2822Level(key)).toBe(r8d2822Of(key)!.level)
    const hit = Object.keys(R8D2822).find((k) => r8d2822Level(k) >= 2)!
    expect(isR8D2822(hit)).toBe(true)
    expect(isR8D2822('nope')).toBe(false)
  })

  it('r8d2822Line 含文字', () => {
    const key = Object.keys(R8D2822)[0]
    expect(r8d2822Line(key)).toContain(r8d2822Of(key)!.text)
  })
})
