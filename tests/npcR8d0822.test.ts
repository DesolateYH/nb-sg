import { describe, it, expect } from 'vitest'
import { R8D0822, r8d0822Of, r8d0822Line, r8d0822Level, isR8D0822, r8d0822Ids } from '../shared/social/npcR8d0822'

describe('NPC 严谨胆', () => {
  it('每人都有严谨胆记录', () => {
    for (const key of Object.keys(R8D0822)) {
      const v = r8d0822Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0822Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0822)[0]
    const v = r8d0822Of(key)!
    v.text = '污染'
    expect(r8d0822Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0822Of(bad)).toBeNull()
      expect(r8d0822Line(bad)).toBe('')
      expect(r8d0822Level(bad)).toBe(0)
      expect(isR8D0822(bad)).toBe(false)
    }
  })

  it('r8d0822Ids 与表键一致', () => {
    expect(r8d0822Ids()).toEqual(Object.keys(R8D0822))
  })

  it('r8d0822Level / isR8D0822 一致', () => {
    for (const key of Object.keys(R8D0822)) expect(r8d0822Level(key)).toBe(r8d0822Of(key)!.level)
    const hit = Object.keys(R8D0822).find((k) => r8d0822Level(k) >= 2)!
    expect(isR8D0822(hit)).toBe(true)
    expect(isR8D0822('nope')).toBe(false)
  })

  it('r8d0822Line 含文字', () => {
    const key = Object.keys(R8D0822)[0]
    expect(r8d0822Line(key)).toContain(r8d0822Of(key)!.text)
  })
})
